import React, { useEffect, useState, useContext, useRef } from 'react'
import { CartContext } from '../context/CartContext';
import { Link, useNavigate } from 'react-router';


export default function ProductAPI() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState('default');
    const [currentPage, setCurrentPage] = useState(1);

    const productsPerPage = 6;

    const productListRef = useRef(null);
    const navigate = useNavigate();

    const { addToCart } = useContext(CartContext);

    useEffect(() => {

        async function getProducts() {
            try {
                const response = await fetch('https://dummyjson.com/products');
                if (!response.ok) {
                    throw new Error('Failed to fetch products');
                }
                const data = await response.json();
                setProducts(data.products);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        getProducts();
    }, [])

   useEffect(() => {
    productListRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}, [currentPage]);

    const handleDetail = (id) => {
        navigate(`/product-detail/${id}`)
    }

    const handleCategoryFilter = (category) => {
        setSelectedCategory(category);
        setCurrentPage(1); // Reset to the first page when changing category
    }


    const filteredProducts = products.filter((product) =>
        (selectedCategory === 'all' || product.category === selectedCategory) &&
        (product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase()))

    );

    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;




    const resetAll = () => {
        setSelectedCategory('all');
        setSearchTerm('');
        setSortOrder('default');
        setCurrentPage(1);
    }

    const sortProducts = (products) => {
        switch (sortOrder) {
            case 'low-to-high':
                return [...products].sort((a, b) => a.price - b.price);
            case 'high-to-low':
                return [...products].sort((a, b) => b.price - a.price);
            default:
                return products;
        }

    };

    const sortedProducts = sortProducts(filteredProducts);

    const currentItems = sortedProducts.slice(startIndex, endIndex);

    { console.log("indexes", startIndex, endIndex) };

    return (
        <div className="w-full max-w-[1360px] mx-auto mt-20" >
            <div className="flex flex-wrap gap-1 mb-4 justify-between items-center pt-5 scroll-mt-24" ref={productListRef} >
                <span>
                    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold text-xs font-bold py-2 px-3 rounded rounded mr-2" onClick={() => handleCategoryFilter('all')}>
                        All
                    </button>
                    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold text-xs font-bold py-2 px-3 rounded rounded mr-2" onClick={() => handleCategoryFilter('beauty')}>
                        Beauty
                    </button>
                    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold text-xs font-bold py-2 px-3 rounded rounded mr-2" onClick={() => handleCategoryFilter('fragrances')}>
                        Fragrances
                    </button>
                    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold text-xs font-bold py-2 px-3 rounded rounded mr-2" onClick={() => handleCategoryFilter('furniture')}>
                        Furniture
                    </button>
                    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold text-xs font-bold py-2 px-3 rounded rounded mr-2" onClick={() => handleCategoryFilter('groceries')}>
                        Groceries
                    </button>
                    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold text-xs font-bold py-2 px-3 rounded rounded mr-2" onClick={() => resetAll()}>
                        Reset
                    </button>
                </span>
                <div className="flex flex-1 items-center gap-2">
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="w-full text-xs font-bold border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                    <select
                        value={sortOrder}
                        onChange={(e) => {
                            setSortOrder(e.target.value);
                            setCurrentPage(1);
                        }
                        }
                        className="border border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="default" className="text-xs font-bold">
                            Sort by: Default
                        </option>
                        <option value="low-to-high" className="text-xs font-bold">
                            Price: Low to High
                        </option>
                        <option value="high-to-low" className="text-xs font-bold">
                            Price: High to Low
                        </option>
                    </select>
                </div>
            </div>

            <div className='flex justify-between items-center mb-4 bg-gray-100 p-2 rounded'>
                <h2>Product Listing</h2>
                <div className='text-sm font-bold'>
                    Showing {currentItems.length} of {filteredProducts.length} products
                </div>

            </div>

            {loading && (
                <p className="w-full max-w-[1360px] mx-auto mt-20 text-center text-lg font-medium text-gray-900 dark:text-white" >Loading products...</p>
            )}

            {error && (
                <p className="w-full max-w-[1360px] mx-auto mt-20 text-center text-lg font-medium text-red-600 dark:text-red-500">Error: {error}</p>
            )}

            {!loading && !error && (
                <div className="grid grid-cols-1  sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 sm:px-4">

                    {sortedProducts.length === 0 ? (
                        <p className="w-full max-w-[1360px] mx-auto mt-20 text-center text-lg font-medium text-gray-900 dark:text-white">No products found.</p>
                    ) :
                        currentItems.map((product) => (
                            <div key={product.id} className='border border-red-50 border-dashed p-4 rounded-lg shadow-md w-full'>
                                <p className="text-sm text-gray-500 font-bold capitalize">
                                    Category: {product.category}
                                </p>
                                <img
                                    src={product.thumbnail}
                                    alt={product.title}
                                    className="w-70 h-70 object-contain mx-auto"
                                />
                                <div className='text-base font-bold mb-2'>{product.title}</div>

                                <div className='text-sm text-gray-600 flex flex-row gap-1 items-center justify-between' >
                                    <p className="font-semibold text-xs">${product.price.toFixed(2)}</p>
                                    <button
                                        className="bg-blue-500 hover:bg-blue-700 text-white text-xs font-bold py-2 px-3 rounded"
                                        onClick={() => handleDetail(product.id)}
                                    >
                                        Product Detail
                                    </button>

                                    <button
                                        className="bg-blue-500 hover:bg-blue-700 text-white text-xs font-bold py-2 px-3 rounded"
                                        onClick={() => addToCart(product)}
                                    >
                                        Add to Cart
                                    </button>

                                    <p className="font-semibold text-xs">Rating: {product.rating}</p>
                                </div>

                            </div>
                        ))
                    }



                </div>

            )}
            <div className="flex justify-between items-center gap-2 mt-4 mb-20">
                <button
                    className="bg-blue-500 hover:bg-blue-700 text-white text-xs font-bold py-2 px-3 rounded mt-4"
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    disabled={currentPage === 1}>
                    Previous Page
                </button>


                <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-1 border rounded ${currentPage === page ? "bg-blue-600 text-white" : "bg-white"
                                }`}
                        >
                            {page}
                        </button>
                    ))}
                </div>

                <button
                    className="bg-blue-500 hover:bg-blue-700 text-white text-xs font-bold py-2 px-3 rounded mt-4 "
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}>
                    Next Page
                </button>
            </div>
        </div>
    )
}
