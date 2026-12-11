<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NewsletterController extends Controller
{
    /** POST /api/newsletter : subscribe (idempotent, re-subscribes if previously unsubscribed) */
    public function subscribe(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email:rfc|max:255',
        ], [
            'email.required' => 'Please enter your email address.',
            'email.email' => 'Please enter a valid email address.',
        ]);

        $email = Str::lower(trim($validated['email']));

        $subscriber = NewsletterSubscriber::firstOrNew(['email' => $email]);
        $subscriber->token ??= Str::random(48);
        $subscriber->unsubscribed_at = null;
        $subscriber->save();

        // Same answer whether or not the address was already subscribed (no email enumeration)
        return response()->json(['message' => "You're subscribed! Thanks for joining us."]);
    }

    /** GET /api/newsletter/unsubscribe/{token} : link to include in every newsletter email */
    public function unsubscribe(string $token)
    {
        $subscriber = NewsletterSubscriber::where('token', $token)->first();

        if ($subscriber && !$subscriber->unsubscribed_at) {
            $subscriber->update(['unsubscribed_at' => now()]);
        }

        return redirect(rtrim(config('app.frontend_url'), '/') . '/?unsubscribed=1');
    }

    /** GET /api/admin/subscribers */
    public function index(Request $request)
    {
        $query = NewsletterSubscriber::query()->latest();

        if ($request->filled('search')) {
            $query->where('email', 'like', '%' . $request->string('search')->trim() . '%');
        }

        return response()->json([
            ...$query->paginate(20)->toArray(),
            'active_total' => NewsletterSubscriber::whereNull('unsubscribed_at')->count(),
        ]);
    }

    /** GET /api/admin/subscribers/export : CSV of active subscribers (for Mailchimp, Brevo, ...) */
    public function export()
    {
        $filename = 'seed2see-subscribers-' . now()->format('Y-m-d') . '.csv';

        return response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['email', 'subscribed_at', 'unsubscribe_url']);

            NewsletterSubscriber::whereNull('unsubscribed_at')->orderBy('id')->chunk(500, function ($rows) use ($out) {
                foreach ($rows as $row) {
                    fputcsv($out, [
                        $row->email,
                        $row->created_at?->toDateTimeString(),
                        url('/api/newsletter/unsubscribe/' . $row->token),
                    ]);
                }
            });

            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** DELETE /api/admin/subscribers/{id} */
    public function destroy(int $id)
    {
        $subscriber = NewsletterSubscriber::find($id);

        if (!$subscriber) {
            return response()->json(['message' => 'Subscriber not found'], 404);
        }

        $subscriber->delete();

        return response()->json(['message' => 'Subscriber removed']);
    }
}
