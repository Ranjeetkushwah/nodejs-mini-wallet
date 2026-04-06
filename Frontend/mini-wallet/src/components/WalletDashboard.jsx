import { useState, useEffect } from 'react';
import { walletApi } from '../services/walletApi';
import '../App.css';

export default function WalletDashboard({ currentUser, onWalletUpdate }) {
  const [walletDetails, setWalletDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTransactions, setShowTransactions] = useState(false);

  useEffect(() => {
    if (currentUser?.userId) {
      fetchWalletDetails();
    }
  }, [currentUser]);

  const fetchWalletDetails = async () => {
    if (!currentUser?.userId) {
      setError('Please select a user first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await walletApi.getWalletDetails(currentUser.userId);
      setWalletDetails(result.data);
      onWalletUpdate(result.data);
    } catch (err) {
      setError(err.message);
      setWalletDetails(null);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg border border-purple-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          💰 Wallet Dashboard
        </h2>
        <button
          onClick={fetchWalletDetails}
          disabled={loading}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400"
        >
          {loading ? '🔄 Loading...' : '📊 Refresh'}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <strong>⚠️ Error:</strong> {error}
        </div>
      )}

      {walletDetails && (
        <div className="space-y-6">
          {/* User Info Card */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
            <h3 className="text-lg font-semibold text-purple-800 mb-4">
              👤 User Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Full Name</p>
                <p className="font-semibold text-gray-800">
                  {walletDetails.user.name}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-semibold text-gray-800">
                  {walletDetails.user.email}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">User ID</p>
                <p className="font-semibold text-gray-800">
                  {walletDetails.user.userId}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  walletDetails.user.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {walletDetails.user.isActive ? '✅ Active' : '❌ Inactive'}
                </span>
              </div>
            </div>
          </div>

          {/* Wallet Balance Card */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
            <h3 className="text-lg font-semibold text-green-800 mb-4">
              💳 Wallet Balance
            </h3>
            <div className="text-center">
              <p className="text-4xl font-bold text-green-600 mb-2">
                {formatCurrency(walletDetails.wallet.balance)}
              </p>
              <p className="text-sm text-gray-600">
                Available Balance
              </p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Wallet ID</p>
                <p className="font-semibold">{walletDetails.wallet.userId}</p>
              </div>
              <div>
                <p className="text-gray-600">Status</p>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  walletDetails.wallet.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {walletDetails.wallet.isActive ? '✅ Active' : '❌ Inactive'}
                </span>
              </div>
              <div>
                <p className="text-gray-600">Created</p>
                <p className="font-semibold">
                  {formatDate(walletDetails.wallet.createdAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Transactions Section */}
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                📋 Transaction History
              </h3>
              <button
                onClick={() => setShowTransactions(!showTransactions)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                {showTransactions ? '📊 Hide' : '📋 Show'} Transactions
              </button>
            </div>

            {showTransactions && walletDetails.transactions && walletDetails.transactions.length > 0 ? (
              <div className="space-y-3">
                {walletDetails.transactions.map((transaction) => (
                  <div
                    key={transaction.transactionId}
                    className={`bg-white p-4 rounded-lg border-l-4 ${
                      transaction.type === 'CREDIT' 
                        ? 'border-green-200' 
                        : 'border-red-200'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          transaction.type === 'CREDIT' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {transaction.type}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          transaction.status === 'SUCCESS' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-orange-100 text-orange-800'
                        }`}>
                          {transaction.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDate(transaction.createdAt)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-sm text-gray-600">Amount</p>
                        <p className={`font-semibold text-lg ${
                          transaction.type === 'CREDIT' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'CREDIT' ? '+' : '-'}
                          {formatCurrency(transaction.amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Reference ID</p>
                        <p className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                          {transaction.referenceId}
                        </p>
                      </div>
                    </div>

                    <div className="border-t pt-3">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Balance Before</p>
                          <p className="font-semibold">
                            {formatCurrency(transaction.balanceBefore)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Balance After</p>
                          <p className="font-semibold">
                            {formatCurrency(transaction.balanceAfter)}
                          </p>
                        </div>
                      </div>

                      {transaction.failureReason && (
                        <div className="col-span-2 mt-3 p-3 bg-red-50 rounded-lg border border-red-200">
                          <p className="text-sm text-red-800">
                            <strong>❌ Failure Reason:</strong> {transaction.failureReason}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <div className="text-6xl mb-4">📭</div>
                <p>No transactions found</p>
                <p className="text-sm">Start by adding money to your wallet</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
