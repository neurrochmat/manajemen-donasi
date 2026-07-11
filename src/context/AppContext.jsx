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
