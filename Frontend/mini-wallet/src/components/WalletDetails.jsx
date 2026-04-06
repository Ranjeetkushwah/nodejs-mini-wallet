import { useState } from 'react';
import { walletApi } from '../services/walletApi';

export default function WalletDetails({ userId, onWalletUpdate }) {
  const [walletDetails, setWalletDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWalletDetails = async () => {
    if (!userId) {
      setError('Please create or select a wallet first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await walletApi.getWalletDetails(userId);
      setWalletDetails(result.data);
      onWalletUpdate(result.data);
    } catch (err) {
      setError(err.message);
      setWalletDetails(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2>Wallet Details</h2>
      <button
        onClick={fetchWalletDetails}
        disabled={loading || !userId}
        style={{
          padding: '0.5rem 1rem',
          fontSize: '1rem',
          backgroundColor: loading || !userId ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading || !userId ? 'not-allowed' : 'pointer',
          marginBottom: '1rem'
        }}
      >
        {loading ? 'Loading...' : 'Get Wallet Details'}
      </button>
      
      {error && (
        <div style={{ color: 'red', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {walletDetails && (
        <div style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '1rem',
          textAlign: 'left',
          backgroundColor: '#f9f9f9'
        }}>
          {/* User Information */}
          {walletDetails.user && (
            <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <h3 style={{ marginBottom: '0.5rem', color: '#333' }}>User Information</h3>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Name:</strong> {walletDetails.user.name}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Email:</strong> {walletDetails.user.email}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>User ID:</strong> {walletDetails.user.userId}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Status:</strong>
                <span style={{ color: walletDetails.user.isActive ? 'green' : 'red' }}>
                  {walletDetails.user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          )}

          {/* Wallet Information */}
          {walletDetails.wallet && (
            <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'white', borderRadius: '4px' }}>
              <h3 style={{ marginBottom: '0.5rem', color: '#333' }}>Wallet Information</h3>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Balance:</strong>
                <span style={{
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  color: walletDetails.wallet.balance >= 0 ? 'green' : 'red'
                }}>
                  ${walletDetails.wallet.balance.toFixed(2)}
                </span>
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Wallet ID:</strong> {walletDetails.wallet.userId}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Status:</strong>
                <span style={{ color: walletDetails.wallet.isActive ? 'green' : 'red' }}>
                  {walletDetails.wallet.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#666' }}>
                <strong>Created:</strong> {new Date(walletDetails.wallet.createdAt).toLocaleString()}
              </div>
            </div>
          )}
          
          {/* Transactions */}
          {walletDetails.transactions && walletDetails.transactions.length > 0 && (
            <div>
              <h3 style={{ marginBottom: '1rem', color: '#333' }}>Recent Transactions (Last 10)</h3>
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {walletDetails.transactions.map((transaction) => (
                  <div
                    key={transaction.transactionId}
                    style={{
                      border: '1px solid #eee',
                      borderRadius: '4px',
                      padding: '0.75rem',
                      marginBottom: '0.5rem',
                      backgroundColor: 'white'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span>
                        <strong>Type:</strong>
                        <span style={{
                          color: transaction.type === 'CREDIT' ? 'green' : 'red',
                          fontWeight: 'bold'
                        }}>
                          {transaction.type}
                        </span>
                      </span>
                      <span style={{
                        color: transaction.status === 'SUCCESS' ? 'green' : 'red',
                        fontWeight: 'bold'
                      }}>
                        {transaction.status}
                      </span>
                    </div>
                    <div style={{ marginBottom: '0.25rem' }}>
                      <strong>Amount:</strong>
                      <span style={{
                        color: transaction.type === 'CREDIT' ? 'green' : 'red',
                        fontWeight: 'bold'
                      }}>
                        ${transaction.amount.toFixed(2)}
                      </span>
                    </div>
                    <div style={{ marginBottom: '0.25rem' }}>
                      <strong>Reference:</strong> {transaction.referenceId}
                    </div>
                    <div style={{ marginBottom: '0.25rem' }}>
                      <strong>Balance Before:</strong> ${transaction.balanceBefore.toFixed(2)}
                    </div>
                    <div style={{ marginBottom: '0.25rem' }}>
                      <strong>Balance After:</strong> ${transaction.balanceAfter.toFixed(2)}
                    </div>
                    {transaction.failureReason && (
                      <div style={{ color: 'red', marginBottom: '0.25rem' }}>
                        <strong>Failure Reason:</strong> {transaction.failureReason}
                      </div>
                    )}
                    <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>
                      {new Date(transaction.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
