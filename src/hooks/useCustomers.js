import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'crm-customer-data';

export function useCustomers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setCustomers(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse customers from local storage', e);
      }
    }
  }, []);

  const saveCustomers = (newCustomers) => {
    setCustomers(newCustomers);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newCustomers));
  };

  const getCustomer = (id) => {
    return customers.find(c => c.id === id);
  };

  const addCustomer = (customerData) => {
    const newCustomer = {
      ...customerData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveCustomers([...customers, newCustomer]);
    return newCustomer.id;
  };

  const updateCustomer = (id, customerData) => {
    const updatedCustomers = customers.map(c => 
      c.id === id 
        ? { ...c, ...customerData, updatedAt: new Date().toISOString() } 
        : c
    );
    saveCustomers(updatedCustomers);
  };

  const deleteCustomer = (id) => {
    saveCustomers(customers.filter(c => c.id !== id));
  };

  return {
    customers,
    getCustomer,
    addCustomer,
    updateCustomer,
    deleteCustomer
  };
}
