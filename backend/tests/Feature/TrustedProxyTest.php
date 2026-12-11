<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class TrustedProxyTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Route::get('/_test/ip', fn () => response()->json(['ip' => request()->ip()]));
    }

    public function test_visitor_ip_is_used_when_request_comes_through_cloudflare(): void
    {
        $this->withServerVariables(['REMOTE_ADDR' => '172.70.1.1']) // a Cloudflare edge IP
            ->getJson('/_test/ip', ['X-Forwarded-For' => '203.0.113.7'])
            ->assertJson(['ip' => '203.0.113.7']);
    }

    public function test_forwarded_header_is_ignored_from_anyone_else(): void
    {
        $this->withServerVariables(['REMOTE_ADDR' => '198.51.100.20'])
            ->getJson('/_test/ip', ['X-Forwarded-For' => '203.0.113.7'])
            ->assertJson(['ip' => '198.51.100.20']);
    }
}
