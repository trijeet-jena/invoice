import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'invoice-app-data';

export function useInvoices() {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setInvoices(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse invoices from local storage', e);
      }
    }
  }, []);

  const saveInvoices = (newInvoices) => {
    setInvoices(newInvoices);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newInvoices));
  };

  const getInvoice = (id) => {
    return invoices.find(inv => inv.id === id);
  };

  const addInvoice = (invoiceData) => {
    const newInvoice = {
      ...invoiceData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveInvoices([...invoices, newInvoice]);
    return newInvoice.id;
  };

  const updateInvoice = (id, invoiceData) => {
    const updatedInvoices = invoices.map(inv => 
      inv.id === id 
        ? { ...inv, ...invoiceData, updatedAt: new Date().toISOString() } 
        : inv
    );
    saveInvoices(updatedInvoices);
  };

  const deleteInvoice = (id) => {
    saveInvoices(invoices.filter(inv => inv.id !== id));
  };

  return {
    invoices,
    getInvoice,
    addInvoice,
    updateInvoice,
    deleteInvoice
  };
}
