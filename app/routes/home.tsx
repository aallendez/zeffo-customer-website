import type { Route } from "./+types/home";
import { useState, useEffect } from "react";
import { MicroAnswer } from "../zeffo-api/MicroAnswer";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Online Store - Shop Electronics, Fashion, Home & More" },
    { name: "description", content: "Shop millions of products with fast shipping" },
  ];
}

interface Article {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // Load articles from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("articles");
    if (stored) {
      setArticles(JSON.parse(stored));
    }
  }, []);

  // Save articles to localStorage whenever articles change
  useEffect(() => {
    localStorage.setItem("articles", JSON.stringify(articles));
  }, [articles]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && content.trim()) {
      const newArticle: Article = {
        id: Date.now().toString(),
        title: title.trim(),
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };
      setArticles([newArticle, ...articles]);
      setTitle("");
      setContent("");
    }
  };

  const handleDelete = (id: string) => {
    setArticles(articles.filter((article) => article.id !== id));
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Amazon-style Header */}
      <header className="bg-gray-900 dark:bg-gray-950 text-white">
        {/* Top Navigation */}
        <div className="px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold">
                <span className="text-white">online</span>
                <span className="text-orange-400">.store</span>
              </div>
              <div className="text-xs text-gray-400 hidden sm:block">
                <div>.com</div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="flex-1 max-w-3xl">
              <div className="flex">
                <select className="px-3 py-2 bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white rounded-l border-r border-gray-300 dark:border-gray-700 text-sm hidden md:block">
                  <option>All</option>
                  <option>Electronics</option>
                  <option>Fashion</option>
                  <option>Home</option>
                  <option>Books</option>
                </select>
                <input
                  type="text"
                  placeholder="Search products..."
                  className="flex-1 px-4 py-2 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:outline-none"
                  readOnly
                />
                <button className="px-4 py-2 bg-orange-400 hover:bg-orange-500 rounded-r">
                  <svg className="w-5 h-5 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Account & Cart */}
            <div className="flex items-center gap-4">
              <div className="text-xs hidden lg:block">
                <div className="text-gray-400">Hello, Sign in</div>
                <div className="font-bold">Account & Lists</div>
              </div>
              <div className="text-xs hidden md:block">
                <div className="text-gray-400">Returns</div>
                <div className="font-bold">& Orders</div>
              </div>
              <div className="relative">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span className="absolute -top-1 -right-1 bg-orange-400 text-gray-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">3</span>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Navigation */}
        <div className="bg-gray-800 dark:bg-gray-900 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-6 text-sm overflow-x-auto">
            <button className="flex items-center gap-1 whitespace-nowrap hover:underline">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              All
            </button>
            <a href="#" className="whitespace-nowrap hover:underline">Today's Deals</a>
            <a href="#" className="whitespace-nowrap hover:underline">Customer Service</a>
            <a href="#" className="whitespace-nowrap hover:underline">Registry</a>
            <a href="#" className="whitespace-nowrap hover:underline">Gift Cards</a>
            <a href="#" className="whitespace-nowrap hover:underline">Sell</a>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="bg-linear-to-r from-blue-600 to-purple-700 text-white py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-2">Deals of the Day</h2>
          <p className="text-blue-100">Limited time offers - Shop now and save big!</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Category Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded shadow hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Electronics</h3>
            <div className="bg-gray-200 dark:bg-gray-700 h-32 rounded mb-3 flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <a href="#" className="text-blue-600 dark:text-blue-400 text-sm hover:underline">Shop now</a>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded shadow hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Fashion</h3>
            <div className="bg-gray-200 dark:bg-gray-700 h-32 rounded mb-3 flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <a href="#" className="text-blue-600 dark:text-blue-400 text-sm hover:underline">Shop now</a>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded shadow hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Home & Kitchen</h3>
            <div className="bg-gray-200 dark:bg-gray-700 h-32 rounded mb-3 flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <a href="#" className="text-blue-600 dark:text-blue-400 text-sm hover:underline">Shop now</a>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded shadow hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Books</h3>
            <div className="bg-gray-200 dark:bg-gray-700 h-32 rounded mb-3 flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <a href="#" className="text-blue-600 dark:text-blue-400 text-sm hover:underline">Shop now</a>
          </div>
        </div>

        {/* AI Shopping Assistant - MicroAnswer Widget */}
        <div className="bg-white dark:bg-gray-800 rounded shadow p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-orange-400 rounded-full flex items-center justify-center">
              <svg className="w-7 h-7 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Shopping Assistant</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">Get personalized product recommendations and answers to your questions</p>
            </div>
          </div>
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">

            {/* INSERT YOUR MICROANSWER WIDGET HERE */}
            <MicroAnswer intentId="82" />


          </div>
        </div>

        {/* Product Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Recommended for You</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => (
              <div key={item} className="bg-white dark:bg-gray-800 rounded shadow hover:shadow-lg transition-shadow cursor-pointer p-4">
                <div className="bg-gray-200 dark:bg-gray-700 h-40 rounded mb-3 flex items-center justify-center">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div className="text-sm text-gray-900 dark:text-white mb-2 line-clamp-2">
                  Product Name {item} - High Quality Item
                </div>
                <div className="flex items-center gap-1 mb-2">
                  <div className="flex text-orange-400">
                    {[1, 2, 3, 4].map((star) => (
                      <svg key={star} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                    <svg className="w-4 h-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">(1,234)</span>
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  ${(Math.random() * 100 + 10).toFixed(2)}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                  FREE delivery
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Deal Banner */}
        <div className="bg-linear-to-r from-orange-400 to-red-500 text-white rounded shadow p-6 mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="text-2xl font-bold mb-2">Today's Lightning Deal</h3>
              <p className="text-lg">Save up to 60% on select items - Hurry, limited stock!</p>
            </div>
            <button className="bg-white text-orange-600 font-bold px-6 py-3 rounded hover:bg-gray-100 transition-colors">
              Shop Deals
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 dark:bg-gray-950 text-white mt-12">
        <div className="bg-gray-700 dark:bg-gray-900 py-4">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <button className="text-sm hover:underline">Back to top</button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
            <div>
              <h3 className="font-bold mb-3">Get to Know Us</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:underline">Careers</a></li>
                <li><a href="#" className="hover:underline">About Us</a></li>
                <li><a href="#" className="hover:underline">Investor Relations</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-3">Make Money with Us</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:underline">Sell on Store</a></li>
                <li><a href="#" className="hover:underline">Become an Affiliate</a></li>
                <li><a href="#" className="hover:underline">Advertise Your Products</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-3">Payment Products</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:underline">Store Card</a></li>
                <li><a href="#" className="hover:underline">Shop with Points</a></li>
                <li><a href="#" className="hover:underline">Reload Your Balance</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-3">Let Us Help You</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:underline">Your Account</a></li>
                <li><a href="#" className="hover:underline">Your Orders</a></li>
                <li><a href="#" className="hover:underline">Shipping & Returns</a></li>
                <li><a href="#" className="hover:underline">Help</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-700 dark:border-gray-800 py-6">
          <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-400">
            © 2024 Online Store, Inc. or its affiliates
          </div>
        </div>
      </footer>
    </div>
  );
}
