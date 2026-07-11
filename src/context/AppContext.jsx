import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchPublicSettings } from '../api/publicDonation';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    appName: 'Donasi Barang',
    appLogo: '',
    itemDescKecil: 'Buku, mainan anak, pakaian satuan',
    itemDescSedang: 'Paperbag baju besar, tas ransel, rice cooker',
    itemDescBesar: '1 Kardus pakaian/buku/mainan, kipas berdiri',
    itemDescSangatBesar: 'Meja belajar, kursi, lemari kecil, kasur lipat',
    depotAddress: 'Donasi Barang Center, Jl. Raya Pemuda No. 102, Jakarta Timur',
    depotPhone: '0812-3456-7890',
    itemCategories: 'pakaian, elektronik, furnitur, buku, peralatan_rt, lainnya',
    pickupTimeSlots: '[{"code":"pagi","label":"Pagi","time":"08:00 - 12:00"},{"code":"siang","label":"Siang","time":"12:00 - 15:00"},{"code":"sore","label":"Sore","time":"15:00 - 17:00"}]',
  });
  const [loading, setLoading] = useState(true);

  const refreshSettings = async () => {
    try {
      const response = await fetchPublicSettings();
      if (response.success && response.data) {
        setSettings({
          appName: response.data.app_name || 'Donasi Barang',
          appLogo: response.data.app_logo || '',
          itemDescKecil: response.data.item_desc_kecil || 'Buku, mainan anak, pakaian satuan',
          itemDescSedang: response.data.item_desc_sedang || 'Paperbag baju besar, tas ransel, rice cooker',
          itemDescBesar: response.data.item_desc_besar || '1 Kardus pakaian/buku/mainan, kipas berdiri',
          itemDescSangatBesar: response.data.item_desc_sangat_besar || 'Meja belajar, kursi, lemari kecil, kasur lipat',
          depotAddress: response.data.depot_address || 'Donasi Barang Center, Jl. Raya Pemuda No. 102, Jakarta Timur',
          depotPhone: response.data.depot_phone || '0812-3456-7890',
          itemCategories: response.data.item_categories || 'pakaian, elektronik, furnitur, buku, peralatan_rt, lainnya',
          pickupTimeSlots: response.data.pickup_time_slots || '[{"code":"pagi","label":"Pagi","time":"08:00 - 12:00"},{"code":"siang","label":"Siang","time":"12:00 - 15:00"},{"code":"sore","label":"Sore","time":"15:00 - 17:00"}]',
        });

        if (response.data.app_name) {
          document.title = response.data.app_name;
        }
      }
    } catch (err) {
      console.error('Gagal memuat pengaturan aplikasi:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <AppContext.Provider value={{ ...settings, loading, refreshSettings }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
