import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { lazy, Suspense } from "react";

// Shop pages ship in the main bundle so browsing is instant.
import Home from "./pages/Home/Home";
import MainLayout from "./layouts/MainLayout";
import Products from "./pages/Products/Products";
import CategoryPage from "./pages/Products/CategoryPage";
import ProductDetails from "./pages/Products/ProductDetails";
import ScrollToTop from "./hooks/ScrollToTop";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminProtectedRoute from "./admin/components/AdminProtectedRoute";

// Everything else is downloaded only when it is first visited.
// The admin panel in particular never reaches regular visitors.
const About = lazy(() => import("./pages/About/About"));
const Contact = lazy(() => import("./pages/Contact/Contact"));
const AuthLayout = lazy(() => import("./layouts/AuthLayout"));
const AuthPage = lazy(() => import("./pages/Auth/AuthPage"));
const Profile = lazy(() => import("./pages/Auth/Profile"));
const VerifyEmail = lazy(() => import("./pages/Auth/VerifyEmail"));
const ForgotPassword = lazy(() => import("./pages/Auth/ForgotPassword/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/Auth/ForgotPassword/ResetPassword"));
const Checkout = lazy(() => import("./pages/Checkout/Checkout"));
const Blog = lazy(() => import("./pages/Blog/Blog"));
const BlogPost = lazy(() => import("./pages/Blog/BlogPost"));
const NotFound = lazy(() => import("./pages/NotFound/NotFound"));

const AdminLayout = lazy(() => import("./admin/layout/AdminLayout"));
const AdminLogin = lazy(() => import("./admin/pages/Login/AdminLogin"));
const Dashboard = lazy(() => import("./admin/pages/Dashboard/Dashboard"));
const ActivitiesPage = lazy(() => import("./admin/pages/Dashboard/ActivitiesPage"));
const Categories = lazy(() => import("./admin/pages/Categories/Categories"));
const CreateCategory = lazy(() => import("./admin/pages/Categories/CreateCategory"));
const EditCategory = lazy(() => import("./admin/pages/Categories/EditCategory"));
const AdminProducts = lazy(() => import("./admin/pages/Products/Products"));
const CreateProduct = lazy(() => import("./admin/pages/Products/CreateProduct"));
const EditProduct = lazy(() => import("./admin/pages/Products/EditProduct"));
const UserManagement = lazy(() => import("./admin/pages/Users/UserManagement"));
const ContactMessages = lazy(() => import("./admin/pages/ContactMessages/ContactMessages"));
const AdminPosts = lazy(() => import("./admin/pages/Blog/Posts"));
const PostForm = lazy(() => import("./admin/pages/Blog/PostForm"));
const Subscribers = lazy(() => import("./admin/pages/Subscribers/Subscribers"));

function App() {
    return (
        <BrowserRouter>
            <ScrollToTop />

            <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
                <Routes>
                    <Route element={<AuthLayout />}>
                        <Route path="/login" element={<AuthPage />} />
                        <Route path="/register" element={<AuthPage />} />
                    </Route>

                    <Route element={<MainLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/products" element={<Products />} />
                        <Route
                            path="/products/category/:categorySlug"
                            element={<CategoryPage />}
                        />
                        <Route path="/products/:productSlug" element={<ProductDetails />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/blog" element={<Blog />} />
                        <Route path="/blog/:postSlug" element={<BlogPost />} />
                        <Route path="*" element={<NotFound />} />
                    </Route>

                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/checkout"
                        element={
                            <ProtectedRoute>
                                <Checkout />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/verify-email"
                        element={
                            <ProtectedRoute>
                                <VerifyEmail />
                            </ProtectedRoute>
                        }
                    />

                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />

                    {/* Admin Routes */}
                    <Route path="/admin/login" element={<AdminLogin />} />

                    <Route path="/admin" 
                        element={
                            <AdminProtectedRoute>
                                <AdminLayout />
                            </AdminProtectedRoute>
                        }
                    >
                        <Route index element={<Dashboard />} />                
                        <Route path="dashboard" element={<Dashboard />} />

                        <Route path="categories" element={<Categories />} />
                        <Route path="categories/create" element={<CreateCategory />} />
                        <Route path="categories/edit/:id" element={<EditCategory />} />

                        <Route path="products" element={<AdminProducts />} />
                        <Route path="products/create" element={<CreateProduct />} />
                        <Route path="products/edit/:id" element={<EditProduct />} />

                        <Route path="users" element={<UserManagement />} />

                        <Route path="messages" element={<ContactMessages />} />

                        <Route path="activities" element={<ActivitiesPage />} />

                        <Route path="blog" element={<AdminPosts />} />
                        <Route path="blog/create" element={<PostForm />} />
                        <Route path="blog/edit/:id" element={<PostForm key="edit" />} />

                        <Route path="subscribers" element={<Subscribers />} />
                    </Route>
                </Routes>
            </Suspense>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />
        </BrowserRouter>
    );
}

export default App;
