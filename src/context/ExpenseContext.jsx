import { useReducer, useContext, createContext, useState, useEffect } from "react";
const ExpenseContext = createContext(null)

const initialExpenses = []

const expenseReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_EXPENSE':
      return [...state, action.payload]

    case 'DELETE_EXPENSE':
      return state.filter((item) => item.id !== action.payload.id)

    case 'UPDATE_EXPENSE':
      return state.map((item) => item.id === action.payload.id ? { ...item, ...action.payload.updatedData } : item)

    case 'RESTORE_EXPENSE':
      return [...state, action.payload]

    default:
      return state
  }
}

function loadExpenses(initialExpenses) {
    try {
      const item = localStorage.getItem('expenses')
      return item !== null ? JSON.parse(item):initialExpenses
    } catch (err) {
      console.error('Error reading localStorage:', err)
      return initialExpenses
    }
}

const UNDO_MS = 6000;

export function ExpenseProvider({ children }) {
  const [editingExpense, setEditingExpense] = useState(null)
  const [lastDeleted, setLastDeleted] = useState(null);
  const [expenses, dispatch] = useReducer(expenseReducer, initialExpenses, loadExpenses)

  useEffect(() => {
    try {
      localStorage.setItem('expenses', JSON.stringify(expenses))
    }
    catch (err) {
      console.error('Error writing to localStorage:', err)
    }
  }, [expenses])

  const deleteExpense = (id) => {
    const targetExpense = expenses.find((expense) => expense.id === id)
    if (!targetExpense) return
    setLastDeleted(targetExpense)
    dispatch({ type: 'DELETE_EXPENSE', payload: { id } })
  }

  const undoDelete = () => {
    if (!lastDeleted) return
    dispatch({ type: 'RESTORE_EXPENSE', payload: lastDeleted })
    setLastDeleted(null)
  }

  const dismissUndo = () => setLastDeleted(null);

  useEffect(() => {
    if (!lastDeleted) return;
    const timer = setTimeout(() => setLastDeleted(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [lastDeleted]);

  return (
    <ExpenseContext.Provider value={{ expenses, editingExpense, setEditingExpense, lastDeleted, dismissUndo, deleteExpense, undoDelete, dispatch }}>
      {children}
    </ExpenseContext.Provider>
  )
}

export function useExpenseContext() {
  return useContext(ExpenseContext)
}
