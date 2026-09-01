'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function DataLoader() {
  const loadDataFromServer = useAppStore((state) => state.loadDataFromServer);
  const dataLoaded = useAppStore((state) => state.dataLoaded);

  useEffect(() => {
    if (!dataLoaded) {
      loadDataFromServer();
    }
  }, [dataLoaded, loadDataFromServer]);

  return null;
}
