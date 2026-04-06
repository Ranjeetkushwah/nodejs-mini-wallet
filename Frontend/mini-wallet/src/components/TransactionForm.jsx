import { useState } from 'react';
import { walletApi } from '../services/walletApi';

export default function TransactionForm({ userId, onTransactionComplete }) {
  const [amount, setAmount] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  // Validation functions
  const validateUserId = (userId) => {
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      return 'User ID is required';
    }
    if (userId.length < 3 || userId.length > 50) {
      return 'User ID must be between 3 and 50 characters';
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(userId)) {
      return 'User ID can only contain letters, numbers, underscores, and hyphens';
    }
    return '';
  };

  const validateAmount = (amount) => {
    if (!amount || amount.trim() === '') {
      return 'Amount is required';
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount)) {
      return 'Amount must be a valid number';
    }
    if (numAmount <= 0) {
      return 'Amount must be greater than 0';
    }
    if (numAmount > 999999999) {
      return 'Amount cannot exceed 999,999,999';
    }
    // Check for valid decimal places (max 2)
    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
      return 'Amount can have maximum 2 decimal places';
    }
    return '';
  };

  const validateReferenceId = (referenceId) => {
    if (!referenceId || typeof referenceId !== 'string' || referenceId.trim().length === 0) {
      return 'Reference ID is required';
    }
    if (referenceId.length < 3 || referenceId.length > 100) {
      return 'Reference ID must be between 3 and 100 characters';
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(referenceId)) {
      return 'Reference ID can only contain letters, numbers, underscores, and hyphens';
    }
    return '';
  };

  // Real-time validation
  const handleUserIdChange = (value) => {
    setUserId(value);
    const error = validateUserId(value);
    setValidationErrors(prev => ({ ...prev, userId: error }));
  };

  const handleAmountChange = (value) => {
    setAmount(value);
    const error = validateAmount(value);
    setValidationErrors(prev => ({ ...prev, amount: error }));
  };

  const handleReferenceIdChange = (value) => {
    setReferenceId(value);
    const error = validateReferenceId(value);
    setValidationErrors(prev => ({ ...prev, referenceId: error }));
  };

  // Form validation before submission
  const validateForm = () => {
    const userIdError = validateUserId(userId);
    const amountError = validateAmount(amount);
    const referenceIdError = validateReferenceId(referenceId);

    setValidationErrors({
      userId: userIdError,
      amount: amountError,
      referenceId: referenceIdError
    });

    return !userIdError && !amountError && !referenceIdError;
  };

  const handleCredit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setError('Please fill required fields before submitting');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await walletApi.creditWallet(userId, parseFloat(amount), referenceId);
      onTransactionComplete(result.data);
      setAmount('');
      setReferenceId('');
      setValidationErrors({});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDebit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setError('Please fix validation errors before submitting');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await walletApi.debitWallet(userId, parseFloat(amount), referenceId);
      onTransactionComplete(result.data);
      setAmount('');
      setReferenceId('');
      setValidationErrors({});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2>Transaction</h2>
      <div style={{ marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="User ID"
          value={userId}
          onChange={(e) => handleUserIdChange(e.target.value)}
          required
          style={{
            padding: '0.5rem',
            fontSize: '1rem',
            marginRight: '0.5rem',
            marginBottom: '0.5rem',
            minWidth: '200px',
            borderColor: validationErrors.userId ? 'red' : '#ccc',
            borderWidth: '1px',
            borderStyle: 'solid'
          }}
        />
        {validationErrors.userId && (
          <div style={{ color: 'red', fontSize: '0.8rem', marginTop: '0.2rem' }}>
            {validationErrors.userId}
          </div>
        )}

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => handleAmountChange(e.target.value)}
          required
          min="0.01"
          step="0.01"
          style={{
            padding: '0.5rem',
            fontSize: '1rem',
            marginRight: '0.5rem',
            marginBottom: '0.5rem',
            minWidth: '150px',
            borderColor: validationErrors.amount ? 'red' : '#ccc',
            borderWidth: '1px',
            borderStyle: 'solid'
          }}
        />
        {validationErrors.amount && (
          <div style={{ color: 'red', fontSize: '0.8rem', marginTop: '0.2rem' }}>
            {validationErrors.amount}
          </div>
        )}

        <input
          type="text"
          placeholder="Reference ID"
          value={referenceId}
          onChange={(e) => handleReferenceIdChange(e.target.value)}
          required
          style={{
            padding: '0.5rem',
            fontSize: '1rem',
            marginRight: '0.5rem',
            marginBottom: '0.5rem',
            minWidth: '200px',
            borderColor: validationErrors.referenceId ? 'red' : '#ccc',
            borderWidth: '1px',
            borderStyle: 'solid'
          }}
        />
        {validationErrors.referenceId && (
          <div style={{ color: 'red', fontSize: '0.8rem', marginTop: '0.2rem' }}>
            {validationErrors.referenceId}
          </div>
        )}
      </div>
      <div>
        <button
          onClick={handleCredit}
          disabled={loading || Object.values(validationErrors).some(error => error)}
          style={{
            padding: '0.5rem 1rem',
            fontSize: '1rem',
            backgroundColor: loading || Object.values(validationErrors).some(error => error) ? '#ccc' : '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading || Object.values(validationErrors).some(error => error) ? 'not-allowed' : 'pointer',
            marginRight: '0.5rem'
          }}
        >
          {loading ? 'Processing...' : 'Credit'}
        </button>
        <button
          onClick={handleDebit}
          disabled={loading || Object.values(validationErrors).some(error => error)}
          style={{
            padding: '0.5rem 1rem',
            fontSize: '1rem',
            backgroundColor: loading || Object.values(validationErrors).some(error => error) ? '#ccc' : '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading || Object.values(validationErrors).some(error => error) ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Processing...' : 'Debit'}
        </button>
      </div>
      {error && (
        <div style={{ color: 'red', marginTop: '0.5rem', padding: '0.5rem', backgroundColor: '#ffebee', border: '1px solid #f44336', borderRadius: '4px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  );
}
