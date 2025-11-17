
import React, { useState, useEffect, createContext, useContext, useRef, useCallback } from 'react';
import { HashRouter, Routes, Route, Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import { User, UserRole, Product, Category, Review, Order, OrderStatus, PayoutRequest, PayoutStatus, ProductStatus } from './types';
import { USERS, PRODUCTS, CATEGORIES, REVIEWS, ORDERS, PAYOUT_REQUESTS } from './constants';
import { getSearchSuggestions } from './services/geminiService';

// --- ICONS --- //
const CodeIcon = ({ className = 'w-6 h-6' }) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" /></svg>;
const SearchIcon = ({ className = 'w-5 h-5' }) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>;
const UserIcon = ({ className = 'w-6 h-6' }) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>;
// FIX: Explicitly typed StarIcon with React.FC to prevent TypeScript errors with the 'key' prop in lists.
const StarIcon: React.FC<{ className?: string, filled?: boolean }> = ({ className = 'w-5 h-5', filled = true }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" /></svg>;
const ChevronDownIcon = ({ className = 'w-4 h-4' }) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>;

// --- MOCK API HOOKS --- //
const useMockApi = () => {
  const [products] = useState<Product[]>(PRODUCTS);
  const [users] = useState<User[]>(USERS);
  const [categories] = useState<Category[]>(CATEGORIES);
  const [reviews] = useState<Review[]>(REVIEWS);
  const [orders] = useState<Order[]>(ORDERS);
  const [payoutRequests] = useState<PayoutRequest[]>(PAYOUT_REQUESTS);

  const getProductById = (id: number) => products.find(p => p.id === id);
  const getReviewsForProduct = (productId: number) => reviews.filter(r => r.productId === productId);
  const getUserById = (id: number) => users.find(u => u.id === id);
  const getCategoryById = (id: number) => categories.find(c => c.id === id);
  const getOrdersForUser = (userId: number) => orders.filter(o => o.buyerId === userId);
  const getProductsForSeller = (sellerId: number) => products.filter(p => p.sellerId === sellerId);

  return { products, users, categories, reviews, orders, payoutRequests, getProductById, getReviewsForProduct, getUserById, getCategoryById, getOrdersForUser, getProductsForSeller };
};

// --- AUTH CONTEXT --- //
interface AuthContextType {
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
}
const AuthContext = createContext<AuthContextType | null>(null);
const useAuth = () => useContext(AuthContext)!;

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const login = (user: User) => setCurrentUser(user);
  const logout = () => setCurrentUser(null);

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Reusable UI Components --- //

const StarRating: React.FC<{ rating: number; totalReviews?: number }> = ({ rating, totalReviews }) => (
  <div className="flex items-center">
    {[...Array(5)].map((_, i) => (
      <StarIcon key={i} className="w-4 h-4 text-amber-400" filled={i < rating} />
    ))}
    {totalReviews !== undefined && <span className="text-xs text-text-secondary ml-1.5">({totalReviews})</span>}
  </div>
);

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { getUserById } = useMockApi();
  const seller = getUserById(product.sellerId);

  return (
    <div className="bg-card rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 group">
      <Link to={`/product/${product.id}`} className="block">
        <img src={product.thumbnail} alt={product.title} className="w-full h-48 object-cover" />
        <div className="p-4">
          <h3 className="text-lg font-semibold text-text-primary truncate group-hover:text-primary">{product.title}</h3>
          <p className="text-sm text-text-secondary mt-1">by {seller?.fullName}</p>
          <div className="flex justify-between items-center mt-3">
            <StarRating rating={product.avgRating} totalReviews={product.totalReviews} />
            <span className="text-xl font-bold text-primary">${product.price.toFixed(2)}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

// --- LAYOUT COMPONENTS --- //

const Header = () => {
    const { currentUser, logout } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    const fetchSuggestions = useCallback(async (query: string) => {
        if (query.length > 2) {
            const result = await getSearchSuggestions(query);
            setSuggestions(result);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    }, []);

    useEffect(() => {
        const handler = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchSuggestions(searchQuery);
        }, 300);
        return () => clearTimeout(debounceTimer);
    }, [searchQuery, fetchSuggestions]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        navigate(`/marketplace?q=${searchQuery}`);
        setShowSuggestions(false);
    };

    const handleSuggestionClick = (suggestion: string) => {
        setSearchQuery(suggestion);
        navigate(`/marketplace?q=${suggestion}`);
        setShowSuggestions(false);
    };

    return (
        <header className="bg-white shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center space-x-2">
                        <CodeIcon className="w-8 h-8 text-primary" />
                        <span className="text-2xl font-bold text-text-primary">CodeCove</span>
                    </Link>
                    <div className="flex-1 max-w-xl mx-8 hidden md:block" ref={searchRef}>
                        <form onSubmit={handleSearch} className="relative">
                            <input
                                type="text"
                                placeholder="Search for products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onFocus={() => searchQuery.length > 2 && setShowSuggestions(true)}
                                className="w-full pl-10 pr-4 py-2 border rounded-full focus:ring-2 focus:ring-primary focus:outline-none"
                            />
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            {showSuggestions && suggestions.length > 0 && (
                                <ul className="absolute top-full mt-2 w-full bg-white border rounded-lg shadow-lg">
                                    {suggestions.map((s, i) => (
                                        <li key={i} onClick={() => handleSuggestionClick(s)} className="px-4 py-2 hover:bg-gray-100 cursor-pointer">{s}</li>
                                    ))}
                                </ul>
                            )}
                        </form>
                    </div>
                    <div className="flex items-center space-x-4">
                        <Link to="/marketplace" className="text-text-secondary hover:text-primary transition">Marketplace</Link>
                        {currentUser ? (
                            <div className="relative group">
                                <button className="flex items-center space-x-2">
                                    <img src={currentUser.avatar} alt={currentUser.fullName} className="w-8 h-8 rounded-full" />
                                    <ChevronDownIcon />
                                </button>
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 invisible group-hover:visible">
                                    <div className="px-4 py-2 text-sm text-gray-700">Signed in as <br /><strong className="truncate">{currentUser.fullName}</strong></div>
                                    <div className="border-t border-gray-100"></div>
                                    <Link to="/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Dashboard</Link>
                                    {currentUser.role === 'admin' && <Link to="/admin" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Admin Panel</Link>}
                                    <a href="#" onClick={logout} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Sign out</a>
                                </div>
                            </div>
                        ) : (
                            <Link to="/login" className="bg-primary text-white px-4 py-2 rounded-full hover:bg-teal-700 transition">Login</Link>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

const Footer = () => (
    <footer className="bg-text-primary text-white mt-auto">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div>
                    <h3 className="font-bold text-lg">CodeCove</h3>
                    <p className="text-sm text-gray-300 mt-2">The ultimate marketplace for developers.</p>
                </div>
                <div>
                    <h4 className="font-semibold">Links</h4>
                    <ul className="mt-2 space-y-1 text-sm text-gray-300">
                        <li><a href="#" className="hover:text-white">About Us</a></li>
                        <li><a href="#" className="hover:text-white">Blog</a></li>
                        <li><a href="#" className="hover:text-white">Contact</a></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold">Legal</h4>
                    <ul className="mt-2 space-y-1 text-sm text-gray-300">
                        <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                        <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold">Follow Us</h4>
                    {/* Social Icons would go here */}
                </div>
            </div>
            <div className="border-t border-gray-700 mt-8 pt-4 text-center text-sm text-gray-400">
                &copy; {new Date().getFullYear()} CodeCove. All rights reserved.
            </div>
        </div>
    </footer>
);

// --- PAGE COMPONENTS --- //

const HomePage = () => {
  const { products } = useMockApi();
  const featuredProducts = products.filter(p => p.status === ProductStatus.APPROVED).slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-primary/10 py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold text-text-primary">Discover Scripts, Themes & Code</h1>
          <p className="mt-4 text-lg text-text-secondary max-w-2xl mx-auto">CodeCove is the leading marketplace for developers to buy and sell ready-to-use web applications, scripts, and plugins.</p>
          <div className="mt-8">
            <Link to="/marketplace" className="bg-primary text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-teal-700 transition shadow-lg">Explore Marketplace</Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-text-primary mb-8">Featured Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

const MarketplacePage = () => {
    const { products, categories } = useMockApi();
    const [filteredProducts, setFilteredProducts] = useState(products.filter(p => p.status === ProductStatus.APPROVED));
    // ... complex filtering logic would go here
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="lg:flex lg:space-x-8">
                {/* Filters */}
                <aside className="w-full lg:w-1/4 mb-8 lg:mb-0">
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h3 className="text-xl font-bold mb-4">Filters</h3>
                        <div>
                            <h4 className="font-semibold mb-2">Category</h4>
                            <ul>
                                {categories.map(cat => <li key={cat.id}><a href="#" className="text-text-secondary hover:text-primary">{cat.name}</a></li>)}
                            </ul>
                        </div>
                        <div className="mt-6">
                            <h4 className="font-semibold mb-2">Price Range</h4>
                            <input type="range" className="w-full" />
                        </div>
                        {/* More filters */}
                    </div>
                </aside>
                {/* Product Grid */}
                <main className="w-full lg:w-3/4">
                    <h1 className="text-3xl font-bold mb-6">Marketplace</h1>
                     <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                        {filteredProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
};

const ProductDetailPage = () => {
    const { id } = useParams();
    const { getProductById, getReviewsForProduct, getUserById } = useMockApi();
    const product = getProductById(Number(id));
    const reviews = getReviewsForProduct(Number(id));
    const seller = product ? getUserById(product.sellerId) : null;

    if (!product || !seller) {
        return <div className="text-center py-20">Product not found.</div>;
    }

    return (
        <div className="bg-background">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="lg:grid lg:grid-cols-3 lg:gap-8">
                    {/* Left Column - Product Info */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h1 className="text-3xl font-bold text-text-primary">{product.title}</h1>
                            <div className="flex items-center mt-2 space-x-4">
                                <StarRating rating={product.avgRating} totalReviews={product.totalReviews} />
                                <span className="text-text-secondary">Version {product.version}</span>
                            </div>
                            <img src={product.screenshots[0] || product.thumbnail} alt="Product Screenshot" className="w-full h-auto object-cover rounded-lg mt-6" />
                            <div className="prose max-w-none mt-6" dangerouslySetInnerHTML={{ __html: product.description.replace(/\n/g, '<br />') }} />
                        </div>
                        {/* Reviews */}
                        <div className="bg-white rounded-lg shadow-md p-6 mt-8">
                           <h2 className="text-2xl font-bold mb-4">Reviews ({reviews.length})</h2>
                           <div className="space-y-6">
                               {reviews.map(review => {
                                   const user = getUserById(review.userId);
                                   return (
                                       <div key={review.id} className="flex space-x-4 border-b pb-4 last:border-b-0 last:pb-0">
                                           <img src={user?.avatar} alt={user?.fullName} className="w-12 h-12 rounded-full" />
                                           <div>
                                               <div className="flex items-center justify-between">
                                                  <h4 className="font-semibold">{user?.fullName}</h4>
                                                  <span className="text-xs text-text-secondary">{new Date(review.createdAt).toLocaleDateString()}</span>
                                               </div>
                                               <StarRating rating={review.rating} />
                                               <p className="mt-2 text-text-secondary">{review.review}</p>
                                           </div>
                                       </div>
                                   );
                               })}
                           </div>
                        </div>
                    </div>
                    {/* Right Column - Purchase Box */}
                    <div className="mt-8 lg:mt-0">
                        <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                            <span className="text-3xl font-bold text-primary">${product.price.toFixed(2)}</span>
                            <button className="w-full bg-primary text-white font-bold py-3 rounded-lg mt-4 hover:bg-teal-700 transition">Add to Cart</button>
                            <button className="w-full bg-secondary text-white font-bold py-3 rounded-lg mt-2 hover:bg-orange-600 transition">Buy Now</button>
                            <div className="mt-6 border-t pt-4 text-sm text-text-secondary">
                               <p><strong>Seller:</strong> <Link to="#" className="text-primary hover:underline">{seller.fullName}</Link></p>
                               <p className="mt-1"><strong>Published:</strong> {new Date(product.createdAt).toLocaleDateString()}</p>
                               <p className="mt-1"><strong>Updated:</strong> {new Date(product.updatedAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DashboardPage = () => {
    const { currentUser } = useAuth();
    const { getOrdersForUser, getProductsForSeller } = useMockApi();
    const [activeTab, setActiveTab] = useState('profile');

    if (!currentUser) return <div>Please log in to view your dashboard.</div>;

    const orders = getOrdersForUser(currentUser.id);
    const sellerProducts = currentUser.role === 'seller' ? getProductsForSeller(currentUser.id) : [];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'profile':
                return <div>
                    <h2 className="text-2xl font-bold">Profile</h2>
                    <p>Name: {currentUser.fullName}</p>
                    <p>Email: {currentUser.email}</p>
                </div>;
            case 'orders':
                return <div>
                    <h2 className="text-2xl font-bold mb-4">My Orders</h2>
                    <div className="bg-white shadow rounded-lg overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th></tr></thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {orders.map(order => <tr key={order.id}><td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.id}</td><td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td><td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${order.totalAmount.toFixed(2)}</td><td className="px-6 py-4 whitespace-nowrap text-sm"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.status === OrderStatus.PAID ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{order.status}</span></td></tr>)}
                          </tbody>
                        </table>
                    </div>
                </div>;
            case 'products':
                return <div><h2 className="text-2xl font-bold">My Products</h2><p>List of products sold by the user.</p></div>;
            default:
                return null;
        }
    }
    
    const TabButton: React.FC<{tabId: string, label: string}> = ({tabId, label}) => (
        <button onClick={() => setActiveTab(tabId)} className={`px-4 py-2 font-semibold rounded-t-lg ${activeTab === tabId ? 'bg-white text-primary border-b-2 border-primary' : 'text-text-secondary hover:bg-gray-100'}`}>
            {label}
        </button>
    );

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold mb-6">My Dashboard</h1>
            <div className="flex border-b">
                <TabButton tabId="profile" label="Profile" />
                <TabButton tabId="orders" label="My Orders" />
                {currentUser.role === 'seller' && <TabButton tabId="products" label="My Products" />}
            </div>
            <div className="bg-white p-6 rounded-b-lg shadow-md">{renderTabContent()}</div>
        </div>
    );
};


const AdminPage = () => {
    const { currentUser } = useAuth();
    const { users, products, orders, payoutRequests } = useMockApi();
    const [activeTab, setActiveTab] = useState('overview');

    if (currentUser?.role !== 'admin') {
        return <div className="text-center py-20 text-red-500">Access Denied. Admins only.</div>
    }

    const renderTabContent = () => {
        switch (activeTab) {
            case 'users':
                return <div><h2 className="text-2xl font-bold mb-4">User Management</h2>{/* User Table */}</div>;
            case 'products':
                return <div>
                    <h2 className="text-2xl font-bold mb-4">Product Moderation</h2>
                    <div className="bg-white shadow rounded-lg overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Seller</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th></tr></thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {products.map(p => {
                                const seller = users.find(u => u.id === p.sellerId);
                                return <tr key={p.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.title}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{seller?.fullName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${p.status === ProductStatus.APPROVED ? 'bg-green-100 text-green-800' : p.status === ProductStatus.PENDING ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>{p.status}</span></td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"><a href="#" className="text-indigo-600 hover:text-indigo-900">Edit</a></td>
                                </tr>;
                            })}
                          </tbody>
                        </table>
                    </div>
                </div>;
            case 'payouts':
                return <div><h2 className="text-2xl font-bold mb-4">Payout Requests</h2>{/* Payout Table */}</div>;
            case 'overview':
            default:
                const totalRevenue = orders.reduce((sum, order) => sum + (order.status === OrderStatus.PAID ? order.totalAmount : 0), 0);
                const pendingProducts = products.filter(p => p.status === ProductStatus.PENDING).length;
                const pendingPayouts = payoutRequests.filter(p => p.status === PayoutStatus.PENDING).length;

                const StatCard: React.FC<{title: string, value: string | number, color: string}> = ({title, value, color}) => (
                    <div className={`bg-white p-6 rounded-lg shadow-md border-l-4 ${color}`}>
                        <h4 className="text-sm font-medium text-gray-500 uppercase">{title}</h4>
                        <p className="mt-1 text-3xl font-semibold text-gray-900">{value}</p>
                    </div>
                );

                return <div>
                    <h2 className="text-2xl font-bold mb-4">Admin Overview</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard title="Total Revenue" value={`$${totalRevenue.toLocaleString()}`} color="border-green-500" />
                        <StatCard title="Total Users" value={users.length} color="border-blue-500" />
                        <StatCard title="Pending Products" value={pendingProducts} color="border-yellow-500" />
                        <StatCard title="Pending Payouts" value={pendingPayouts} color="border-orange-500" />
                    </div>
                </div>;
        }
    };
    
    const SideNavLink: React.FC<{tabId: string, label: string}> = ({tabId, label}) => (
        <a href="#" onClick={(e) => { e.preventDefault(); setActiveTab(tabId); }} className={`block px-4 py-2 rounded-md ${activeTab === tabId ? 'bg-primary text-white' : 'text-text-secondary hover:bg-gray-200'}`}>{label}</a>
    );

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold mb-6">Admin Panel</h1>
            <div className="flex flex-col md:flex-row md:space-x-8">
                <aside className="md:w-1/4 mb-6 md:mb-0">
                    <nav className="space-y-1">
                        <SideNavLink tabId="overview" label="Overview" />
                        <SideNavLink tabId="users" label="Users" />
                        <SideNavLink tabId="products" label="Products" />
                        <SideNavLink tabId="payouts" label="Payouts" />
                    </nav>
                </aside>
                <main className="md:w-3/4">
                    {renderTabContent()}
                </main>
            </div>
        </div>
    );
};

const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const { users } = useMockApi();

    const handleLogin = (user: User) => {
        login(user);
        navigate('/dashboard');
    }

    return (
        <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Sign in to your account</h2>
                    <p className="mt-2 text-center text-sm text-gray-600">Or choose a demo user to login:</p>
                </div>
                <div className="space-y-4">
                    <button onClick={() => handleLogin(users.find(u => u.role === UserRole.ADMIN)!)} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700">Login as Admin</button>
                    <button onClick={() => handleLogin(users.find(u => u.role === UserRole.SELLER)!)} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">Login as Seller</button>
                    <button onClick={() => handleLogin(users.find(u => u.role === UserRole.BUYER)!)} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">Login as Buyer</button>
                </div>
            </div>
        </div>
    )
}

// --- MAIN APP COMPONENT --- //
function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <div className="flex flex-col min-h-screen bg-background font-sans text-text-primary">
          <Header />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/login" element={<LoginPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </HashRouter>
    </AuthProvider>
  );
}

export default App;
