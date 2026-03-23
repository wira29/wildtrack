import { createContext, useContext, useState, useEffect } from "react";

const AtrContext = createContext();

export const AtrContextProvider = ({ children }) => {
    const [selectedTrip, setSelectedTrip] = useState(() => {
        const saved = localStorage.getItem("selectedTrip");
        return saved ? JSON.parse(saved) : {};
    });

    useEffect(() => {
        localStorage.setItem("selectedTrip", JSON.stringify(selectedTrip));
    }, [selectedTrip]);

    const value = {
        selectedTrip,
        setSelectedTrip,
    };

    return (
        <AtrContext.Provider value={value}>
            {children}
        </AtrContext.Provider>
    );
};

export const useAtrContext = () => {
    const context = useContext(AtrContext);
    if (!context) {
        throw new Error("useAtrContext must be used within AtrContextProvider");
    }
    return context;
};
