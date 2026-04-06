import { useState } from "react";
import UserForm from "../components/UserForm";
import UserList from "../components/UserList";
import WalletForm from "../components/WalletForm";
import TransactionForm from "../components/TransactionForm";
import WalletDetails from "../components/WalletDetails";
import WalletDashboard from "../components/WalletDashboard";
import "../App.css";

export default function Home() {
    const [currentUser, setCurrentUser] = useState(null);
    const [currentWallet, setCurrentWallet] = useState(null);
    
    const handleUserCreated = (userData) => {
        setCurrentUser(userData);
    };

    const handleUserSelect = (user) => {
        setCurrentUser(user);
        if (user.wallet) {
            setCurrentWallet(user.wallet);
        }
    };

    const handleWalletCreated = (walletData) => {
        setCurrentWallet(walletData);
    };

    const handleTransactionComplete = (transactionData) => {
        setCurrentWallet(transactionData);
    };

    const handleWalletUpdate = (walletData) => {
        setCurrentWallet(walletData);
    };

    return (
        <div className="min-h-screen gradient-purple p-8 font-sans">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-12 relative">
                    <h1 className="text-5xl font-extrabold mb-2 bg-gradient-to-r from-white to-gray-100 bg-clip-text text-transparent">
                        Mini-Wallet Application
                    </h1>
                    <p className="text-xl text-white/80 font-normal">
                        Manage your digital wallet with ease and security
                    </p>
                </header>

                {/* User Management Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    <div className="bg-white rounded-2xl p-8 shadow-md border border-purple-100 card-hover">
                        <UserForm onUserCreated={handleUserCreated} />
                    </div>

                    <div className="bg-white rounded-2xl p-8 shadow-md border border-purple-100 card-hover">
                        <UserList onUserSelect={handleUserSelect} />
                    </div>
                </div>

                {/* Wallet Operations Section */}
                {currentUser && (
                    <div className="space-y-8">
                        {/* Wallet Dashboard */}
                        <WalletDashboard
                            currentUser={currentUser}
                            onWalletUpdate={handleWalletUpdate}
                        />

                        {/* Action Buttons */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white rounded-2xl p-8 shadow-md border border-purple-100 card-hover">
                                <WalletForm
                                    onWalletCreated={handleWalletCreated}
                                    currentUser={currentUser}
                                />
                            </div>

                            <div className="bg-white rounded-2xl p-8 shadow-md border border-purple-100 card-hover">
                                <TransactionForm
                                    userId={currentWallet?.userId || currentUser.userId}
                                        onTransactionComplete={handleTransactionComplete}
                                    />
                            </div>

                            <div className="bg-white rounded-2xl p-8 shadow-md border border-purple-100 card-hover">
                                <WalletDetails
                                    userId={currentWallet?.userId || currentUser.userId}
                                    onWalletUpdate={handleWalletUpdate}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {!currentUser && (
                    <div className="text-center p-12 gradient-purple rounded-2xl text-white mt-8 relative overflow-hidden animate-fade-in">
                        <h3 className="text-3xl font-bold mb-4 relative z-10">
                            🚀 Welcome to Mini-Wallet!
                        </h3>
                        <p className="text-lg leading-relaxed opacity-95 relative z-10 max-w-2xl mx-auto">
                            Create a user to get started with managing wallets and transactions.
                            Experience seamless digital wallet management with our intuitive interface.
                        </p>
                    </div>
                )}

                {currentUser && !currentWallet && (
                    <div className="text-center p-8 gradient-green rounded-2xl text-white mt-8 relative overflow-hidden animate-fade-in">
                        <h3 className="text-2xl font-bold mb-2">
                            ✅ User Created Successfully!
                        </h3>
                        <p className="text-base opacity-95">
                            Now create a wallet for <strong>{currentUser.name}</strong> to start managing transactions.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}