import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'crm-enquiry-data';

export function useEnquiries() {
  const [enquiries, setEnquiries] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setEnquiries(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse enquiries from local storage', e);
      }
    }
  }, []);

  const saveEnquiries = (newEnquiries) => {
    setEnquiries(newEnquiries);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newEnquiries));
  };

  const getEnquiry = (id) => {
    return enquiries.find(e => e.id === id);
  };

  const addEnquiry = (enquiryData) => {
    const newEnquiry = {
      ...enquiryData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveEnquiries([...enquiries, newEnquiry]);
    return newEnquiry.id;
  };

  const updateEnquiry = (id, enquiryData) => {
    const updatedEnquiries = enquiries.map(e => 
      e.id === id 
        ? { ...e, ...enquiryData, updatedAt: new Date().toISOString() } 
        : e
    );
    saveEnquiries(updatedEnquiries);
  };

  const deleteEnquiry = (id) => {
    saveEnquiries(enquiries.filter(e => e.id !== id));
  };

  return {
    enquiries,
    getEnquiry,
    addEnquiry,
    updateEnquiry,
    deleteEnquiry
  };
}
