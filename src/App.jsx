import React, { useState, useEffect } from 'react';

// Main App component
const App = () => {
    // State to store income, expenses, and transaction history
    const [income, setIncome] = useState(0);
    const [expenses, setExpenses] = useState(0);
    const [transactions, setTransactions] = useState([]);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('income'); // 'income' or 'expense'

    // Calculate net balance whenever income or expenses change
    const netBalance = income - expenses;

    // Load transactions from local storage on initial render (optional but good practice)
    useEffect(() => {
        const storedTransactions = localStorage.getItem('transactions');
        if (storedTransactions) {
            const parsedTransactions = JSON.parse(storedTransactions);
            setTransactions(parsedTransactions);
            // Recalculate income and expenses from stored transactions
            let totalIncome = 0;
            let totalExpenses = 0;
            parsedTransactions.forEach(t => {
                if (t.type === 'income') {
                    totalIncome += t.amount;
                } else {
                    totalExpenses += t.amount;
                }
            });
            setIncome(totalIncome);
            setExpenses(totalExpenses);
        }
    }, []);

    // Save transactions to local storage whenever they change
    useEffect(() => {
        localStorage.setItem('transactions', JSON.stringify(transactions));
    }, [transactions]);


    // Handle adding a new transaction
    const handleAddTransaction = (e) => {
        e.preventDefault(); // Prevent default form submission

        // Validate input
        if (!description.trim() || !amount || isNaN(amount) || parseFloat(amount) <= 0) {
            alert('Please enter a valid description and a positive amount.'); // Using alert for simplicity, would use modal in production
            return;
        }

        const newAmount = parseFloat(amount);
        const newTransaction = {
            id: new Date().getTime(), // Unique ID for the transaction
            description,
            amount: newAmount,
            type,
            date: new Date().toLocaleDateString(), // Add date for tracking
        };

        setTransactions([...transactions, newTransaction]); // Add new transaction to history

        // Update income or expenses based on transaction type
        if (type === 'income') {
            setIncome(prevIncome => prevIncome + newAmount);
        } else {
            setExpenses(prevExpenses => prevExpenses + newAmount);
        }

        // Clear form fields
        setDescription('');
        setAmount('');
    };

    // Handle deleting a transaction
    const handleDeleteTransaction = (id, amount, type) => {
        const updatedTransactions = transactions.filter(t => t.id !== id);
        setTransactions(updatedTransactions);

        // Adjust income or expenses when a transaction is deleted
        if (type === 'income') {
            setIncome(prevIncome => prevIncome - amount);
        } else {
            setExpenses(prevExpenses => prevExpenses - amount);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            {/* Tailwind CSS CDN for styling */}
            <script src="https://cdn.tailwindcss.com"></script>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
            <style>
                {`
                body {
                    font-family: 'Inter', sans-serif;
                }
                .scroll-area {
                    max-height: 400px; /* Limit height for scrollable transaction list */
                    overflow-y: auto; /* Enable vertical scrolling */
                }
                `}
            </style>

            <div className="bg-white rounded-lg shadow-xl p-6 md:p-8 w-full max-w-md">
                <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">Budget Tracker</h1>

                {/* Balance Summary */}
                <div className="grid grid-cols-3 gap-4 mb-6 text-center">
                    <div className="bg-blue-100 p-4 rounded-lg shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-700">Income</h2>
                        <p className="text-2xl font-bold text-green-600">${income.toFixed(2)}</p>
                    </div>
                    <div className="bg-red-100 p-4 rounded-lg shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-700">Expenses</h2>
                        <p className="text-2xl font-bold text-red-600">${expenses.toFixed(2)}</p>
                    </div>
                    <div className={`p-4 rounded-lg shadow-sm ${netBalance >= 0 ? 'bg-green-100' : 'bg-orange-100'}`}>
                        <h2 className="text-lg font-semibold text-gray-700">Net Balance</h2>
                        <p className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-800' : 'text-orange-800'}`}>
                            ${netBalance.toFixed(2)}
                        </p>
                    </div>
                </div>

                {/* Add New Transaction Form */}
                <form onSubmit={handleAddTransaction} className="mb-6 space-y-4">
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <input
                            type="text"
                            id="description"
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                            placeholder="e.g., Groceries, Salary, Rent"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                            Amount
                        </label>
                        <input
                            type="number"
                            id="amount"
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                            placeholder="e.g., 50.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            min="0.01"
                            step="0.01"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                            Type
                        </label>
                        <select
                            id="type"
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                        >
                            <option value="income">Income</option>
                            <option value="expense">Expense</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white p-3 rounded-md font-semibold hover:bg-blue-700 transition-colors duration-200 shadow-md"
                    >
                        Add Transaction
                    </button>
                </form>

                {/* Transaction History */}
                <div>
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Transaction History</h2>
                    {transactions.length === 0 ? (
                        <p className="text-gray-500 text-center">No transactions yet. Add some above!</p>
                    ) : (
                        <div className="scroll-area pr-2"> {/* Added padding-right for scrollbar */}
                            <ul className="space-y-3">
                                {transactions.map((transaction) => (
                                    <li
                                        key={transaction.id}
                                        className={`flex items-center justify-between p-3 rounded-md shadow-sm border ${
                                            transaction.type === 'income' ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'
                                        }`}
                                    >
                                        <div>
                                            <p className="font-medium text-gray-800">{transaction.description}</p>
                                            <p className="text-sm text-gray-600">{transaction.date}</p>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <span className={`font-semibold ${
                                                transaction.type === 'income' ? 'text-green-700' : 'text-red-700'
                                            }`}>
                                                {transaction.type === 'expense' ? '-' : '+'}${transaction.amount.toFixed(2)}
                                            </span>
                                            <button
                                                onClick={() => handleDeleteTransaction(transaction.id, transaction.amount, transaction.type)}
                                                className="p-1 rounded-full bg-red-500 text-white hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                                aria-label="Delete transaction"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default App;
