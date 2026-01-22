import Header from '@/components/layout/Header';
import Link from 'next/link';
import FeaturedProducts from '@/components/products/FeaturedProducts';

export default function Home() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        {/* Hero Section */}
        <section className="relative bg-sand-100 py-32">
          <div className="container mx-auto px-6 text-center">
            <h1 className="text-6xl md:text-7xl font-serif font-semibold text-sand-900 mb-6 tracking-tight">
              Timeless Furniture
            </h1>
            <p className="text-xl text-sand-600 mb-10 max-w-2xl mx-auto font-light">
              Curated collections for sophisticated living spaces
            </p>
            <div className="flex justify-center gap-6">
              <Link href="/products" className="btn-primary px-10 py-4 text-base">
                Explore Collection
              </Link>
              <Link href="/register" className="btn-secondary px-10 py-4 text-base">
                Create Account
              </Link>
            </div>
          </div>
        </section>

        {/* Featured Products Section */}
        <FeaturedProducts />

        {/* Features Section */}
        <section className="py-24 bg-white">
          <div className="container mx-auto px-6">
            <h2 className="text-4xl font-serif text-center mb-16 text-sand-900">Our Promise</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-primary-50 rounded-full flex items-center justify-center">
                  <svg className="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-serif mb-3 text-sand-900">Premium Quality</h3>
                <p className="text-sand-600 leading-relaxed">
                  Handcrafted pieces designed to last generations
                </p>
              </div>
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-primary-50 rounded-full flex items-center justify-center">
                  <svg className="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h3 className="text-2xl font-serif mb-3 text-sand-900">Delivered with Care</h3>
                <p className="text-sand-600 leading-relaxed">
                  White-glove delivery and installation service
                </p>
              </div>
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-primary-50 rounded-full flex items-center justify-center">
                  <svg className="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-serif mb-3 text-sand-900">Customer Loved</h3>
                <p className="text-sand-600 leading-relaxed">
                  Trusted by thousands of satisfied homeowners
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Category Preview Section */}
        <section className="py-24 bg-sand-50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-serif mb-4 text-sand-900">Shop by Room</h2>
              <p className="text-sand-600">Discover furniture perfectly suited for every space</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Link href="/products?category=living-room" className="group relative overflow-hidden rounded-lg aspect-[4/5] bg-sand-200">
                <div className="absolute inset-0 bg-gradient-to-t from-sand-900/60 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <h3 className="text-3xl font-serif text-white mb-2">Living Room</h3>
                  <p className="text-sand-100 text-sm">Sofas, Chairs & Tables</p>
                </div>
              </Link>
              <Link href="/products?category=bedroom" className="group relative overflow-hidden rounded-lg aspect-[4/5] bg-sand-200">
                <div className="absolute inset-0 bg-gradient-to-t from-sand-900/60 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <h3 className="text-3xl font-serif text-white mb-2">Bedroom</h3>
                  <p className="text-sand-100 text-sm">Beds, Dressers & Nightstands</p>
                </div>
              </Link>
              <Link href="/products?category=dining" className="group relative overflow-hidden rounded-lg aspect-[4/5] bg-sand-200">
                <div className="absolute inset-0 bg-gradient-to-t from-sand-900/60 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <h3 className="text-3xl font-serif text-white mb-2">Dining</h3>
                  <p className="text-sand-100 text-sm">Tables, Chairs & Storage</p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary-600">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-4xl font-serif mb-6 text-white">Start Your Journey</h2>
            <p className="text-primary-50 mb-8 text-lg max-w-2xl mx-auto">
              Create an account to save your favorites, track orders, and receive exclusive updates
            </p>
            <Link href="/register" className="inline-block px-10 py-4 bg-white text-primary-700 rounded-md font-medium hover:bg-sand-50 transition-colors">
              Create Your Account
            </Link>
          </div>
        </section>

        {/* Development Status */}
        <section className="py-16 bg-white border-t border-sand-200">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-serif mb-3 text-sand-900">Development Status</h3>
                <p className="text-sand-600">Building your premium furniture e-commerce experience</p>
              </div>
              <div className="card">
                <h4 className="font-semibold mb-4 text-sand-900">✅ Phase 1 Complete - Authentication</h4>
                <ul className="space-y-2 text-sand-700">
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    User registration & login system
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    JWT authentication with secure cookies
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Role-based access control (Admin & Customer)
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Premium Vitti Living-inspired design system
                  </li>
                </ul>
                <div className="mt-6 pt-6 border-t border-sand-200">
                  <p className="text-sand-600 text-sm">
                    <strong className="text-sand-900">Next:</strong> Admin Dashboard & Product Management
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
