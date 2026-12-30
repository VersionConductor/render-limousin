import { apiRequest } from "@/services/api";
import { createContext, useContext, useState, useEffect } from "react";

const ProductContext = createContext(null);

export const ProductContextProvider = ({ children }) => {

    const [isPriceFilter, setIsPriceFilter] = useState(false);
    const [error, setIsError] = useState(false);
    const [loading, setIsLoading] = useState(false);
    // Initialize as null or an empty object if your backend returns { products: [...] }
    const [priceProducts, setIsPriceProducts] = useState(null); 

    const handlePriceFilter = () => {
        setIsPriceFilter(priceFilter => !priceFilter);
    }

    // 1. ADD THE RESET FUNCTION HERE
    const resetPriceFilter = () => {
        setIsPriceProducts(null); // Clears the filtered data
        setIsPriceFilter(false);   // Turns off the active filter state
        setIsError(false);         // Clears any previous errors
    };

    const filterUrl = typeof route === 'function' ? route('lument.pricetrange') : '/shopall/pricetrange';
    const handlePriceRange = async (minMaxPrice = {}) => {
        setIsError(false);
        setIsLoading(true);

        try {
            const result = await apiRequest(filterUrl, {
                method: "POST",
                headers: {
                    "X-Requested-With": "XMLHttpRequest",
                },
                body: JSON.stringify(minMaxPrice)
            });
            setIsPriceProducts(result);
            setIsPriceFilter(true); // Automatically turn on filter flag when successful
        } catch (error) {
            console.log(error);
            setIsError(error.message);
        } finally {
            setIsLoading(false);
        }
    }

    const value = {
        error,
        setIsError,
        loading,
        setIsLoading,
        priceProducts,
        isPriceFilter,
        handlePriceFilter,
        handlePriceRange,
        resetPriceFilter, // 2. EXPOSE IT IN THE CONTEXT VALUE
    };

    return (
        <ProductContext.Provider value={value}>
            { children }
        </ProductContext.Provider>
    );
}

export function useProduct() {
    const context = useContext(ProductContext);

    if (context == null) {
        throw new Error("useProduct must be wrapped with ProductContextProvider");
    }

    return context;
}