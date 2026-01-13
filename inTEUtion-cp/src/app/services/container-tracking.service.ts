import { Injectable, signal } from '@angular/core';

export interface ContainerStatus {
  id: string;
  containerNumber: string;
  bookingNumber: string;
  blNumber: string;
  status: 'In Transit' | 'At Port' | 'Delivered' | 'Customs Hold';
  currentLocation: string;
  origin: string;
  destination: string;
  estimatedArrival?: string;
  actualArrival?: string;
  vesselName?: string;
  shippingLine: string;
  containerType: string;
  weight?: string;
  lastUpdate: string;
}

@Injectable({
  providedIn: 'root'
})
export class ContainerTrackingService {
  // Mock data - In production, this would come from an API
  private mockContainers: ContainerStatus[] = [
    {
      id: '1',
      containerNumber: 'MSKU1234567',
      bookingNumber: 'BK2024001',
      blNumber: 'BL2024001',
      status: 'In Transit',
      currentLocation: 'Singapore Port',
      origin: 'Shanghai, China',
      destination: 'Los Angeles, USA',
      estimatedArrival: '2024-02-15',
      vesselName: 'MV Ocean Express',
      shippingLine: 'Maersk Line',
      containerType: '40ft Standard',
      weight: '25,000 kg',
      lastUpdate: '2024-01-28T10:30:00Z'
    },
    {
      id: '2',
      containerNumber: 'COSU9876543',
      bookingNumber: 'BK2024002',
      blNumber: 'BL2024002',
      status: 'At Port',
      currentLocation: 'Los Angeles Port',
      origin: 'Singapore',
      destination: 'New York, USA',
      estimatedArrival: '2024-02-10',
      actualArrival: '2024-02-08',
      vesselName: 'MV Pacific Star',
      shippingLine: 'COSCO Shipping',
      containerType: '20ft Standard',
      weight: '18,500 kg',
      lastUpdate: '2024-02-08T14:20:00Z'
    },
    {
      id: '3',
      containerNumber: 'HLCU4567890',
      bookingNumber: 'BK2024003',
      blNumber: 'BL2024003',
      status: 'Delivered',
      currentLocation: 'New York Warehouse',
      origin: 'Rotterdam, Netherlands',
      destination: 'New York, USA',
      estimatedArrival: '2024-01-25',
      actualArrival: '2024-01-24',
      vesselName: 'MV Atlantic Voyager',
      shippingLine: 'Hapag-Lloyd',
      containerType: '40ft High Cube',
      weight: '28,000 kg',
      lastUpdate: '2024-01-25T09:15:00Z'
    },
    {
      id: '4',
      containerNumber: 'EVER1234567',
      bookingNumber: 'BK2024004',
      blNumber: 'BL2024004',
      status: 'Customs Hold',
      currentLocation: 'Customs Inspection Area',
      origin: 'Busan, South Korea',
      destination: 'Long Beach, USA',
      estimatedArrival: '2024-02-20',
      vesselName: 'MV Asia Pacific',
      shippingLine: 'Evergreen Line',
      containerType: '40ft Standard',
      weight: '22,000 kg',
      lastUpdate: '2024-02-05T16:45:00Z'
    }
  ];

  private searchResults = signal<ContainerStatus[]>([]);
  private isLoading = signal<boolean>(false);
  private error = signal<string | null>(null);

  getSearchResults() {
    return this.searchResults.asReadonly();
  }

  getIsLoading() {
    return this.isLoading.asReadonly();
  }

  getError() {
    return this.error.asReadonly();
  }

  searchByContainerNumber(containerNumber: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    
    setTimeout(() => {
      const results = this.mockContainers.filter(
        container => container.containerNumber.toLowerCase().includes(containerNumber.toLowerCase())
      );
      
      this.searchResults.set(results);
      this.isLoading.set(false);
      
      if (results.length === 0) {
        this.error.set('No containers found with the provided container number.');
      }
    }, 500);
  }

  searchByBookingNumber(bookingNumber: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    
    setTimeout(() => {
      const results = this.mockContainers.filter(
        container => container.bookingNumber.toLowerCase().includes(bookingNumber.toLowerCase())
      );
      
      this.searchResults.set(results);
      this.isLoading.set(false);
      
      if (results.length === 0) {
        this.error.set('No containers found with the provided booking number.');
      }
    }, 500);
  }

  searchByBlNumber(blNumber: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    
    setTimeout(() => {
      const results = this.mockContainers.filter(
        container => container.blNumber.toLowerCase().includes(blNumber.toLowerCase())
      );
      
      this.searchResults.set(results);
      this.isLoading.set(false);
      
      if (results.length === 0) {
        this.error.set('No containers found with the provided BL number.');
      }
    }, 500);
  }

  clearSearch(): void {
    this.searchResults.set([]);
    this.error.set(null);
  }

  
}
