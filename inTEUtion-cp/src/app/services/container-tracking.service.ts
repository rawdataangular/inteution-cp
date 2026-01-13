import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject, debounceTime, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ContainerStatus {
  id: string;
  containerNumber: string;
  bookingNumber?: string;
  blNumber?: string;
  status: 'In Transit' | 'At Port' | 'Delivered' | 'Customs Hold' | 'ACTIVE' | 'INACTIVE';
  currentLocation: string;
  origin?: string;
  destination?: string;
  estimatedArrival?: string;
  actualArrival?: string;
  vesselName?: string;
  shippingLine: string;
  containerType: string;
  weight?: string;
  lastUpdate: string;
  // Additional fields from API
  equipmentTypeCode?: string;
  currentOfficeName?: string;
  lineName?: string;
  statusFromApi?: string;
}

// API Response Interfaces
export interface EquipmentResponse {
  id: number;
  number: string;
  status: string;
  equipmentTypeCode: string;
  currentOfficeName: string;
  currentOfficeCode: string;
  lineName: string;
  lineCode: string;
  containerCategory: string;
  tareWeight: number;
  maxGrossWeight: number;
  weightUnitName: string;
  updatedOn: string;
  [key: string]: any;
}

export interface EquipmentApiResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: EquipmentResponse[];
}

@Injectable({
  providedIn: 'root'
})
export class ContainerTrackingService {
  private http = inject(HttpClient);
  private searchResults = signal<ContainerStatus[]>([]);
  private isLoading = signal<boolean>(false);
  private error = signal<string | null>(null);
  private typeAheadResults = signal<ContainerStatus[]>([]);
  private showTypeAhead = signal<boolean>(false);

  // Subject for debounced type-ahead search
  private searchSubject = new Subject<string>();

  constructor() {
    // Setup debounced type-ahead search
    this.searchSubject.pipe(
      debounceTime(300), // Wait 300ms after user stops typing
      distinctUntilChanged(), // Only search if value changed
      switchMap((searchTerm: string) => {
        if (!searchTerm || searchTerm.length < 2) {
          this.typeAheadResults.set([]);
          this.showTypeAhead.set(false);
          return of([]);
        }
        return this.searchContainersAPI(searchTerm);
      })
    ).subscribe({
      next: (results) => {
        this.typeAheadResults.set(results);
        this.showTypeAhead.set(results.length > 0);
      },
      error: (error) => {
        console.error('Type-ahead search error:', error);
        this.typeAheadResults.set([]);
        this.showTypeAhead.set(false);
      }
    });
  }

  getSearchResults() {
    return this.searchResults.asReadonly();
  }

  getIsLoading() {
    return this.isLoading.asReadonly();
  }

  getError() {
    return this.error.asReadonly();
  }

  getTypeAheadResults() {
    return this.typeAheadResults.asReadonly();
  }

  getShowTypeAhead() {
    return this.showTypeAhead.asReadonly();
  }

  /**
   * Trigger type-ahead search (debounced)
   */
  searchTypeAhead(containerNumber: string): void {
    this.searchSubject.next(containerNumber);
  }

  /**
   * Hide type-ahead dropdown
   */
  hideTypeAhead(): void {
    this.showTypeAhead.set(false);
  }

  /**
   * Search containers from API
   */
  private searchContainersAPI(number: string): Observable<ContainerStatus[]> {
    const params = new HttpParams().set('number', number);
    const url = `${environment.baseUrl}core/base/v1/equipments/`;

    return this.http.get<EquipmentApiResponse>(url, { 
      params,
      headers: {
        'Accept': 'application/json, text/plain, */*'
      },
      withCredentials: true // Important for cookies (CSRF token)
    }).pipe(
      switchMap((response) => {
        const containers = this.mapApiResponseToContainerStatus(response.results);
        return of(containers);
      }),
      catchError((error) => {
        console.error('API search error:', error);
        return of([]);
      })
    );
  }

  /**
   * Map API response to ContainerStatus
   */
  private mapApiResponseToContainerStatus(equipments: EquipmentResponse[]): ContainerStatus[] {
    return equipments.map((equipment) => ({
      id: String(equipment.id),
      containerNumber: equipment.number,
      status: this.mapStatus(equipment.status),
      currentLocation: equipment.currentOfficeName || 'Unknown',
      shippingLine: equipment.lineName || 'Unknown',
      containerType: equipment.equipmentTypeCode || 'Unknown',
      weight: equipment.tareWeight 
        ? `${equipment.tareWeight} ${equipment.weightUnitName || 'kg'}` 
        : undefined,
      lastUpdate: equipment.updatedOn,
      equipmentTypeCode: equipment.equipmentTypeCode,
      currentOfficeName: equipment.currentOfficeName,
      lineName: equipment.lineName,
      statusFromApi: equipment.status,
      // Optional fields
      bookingNumber: undefined,
      blNumber: undefined,
      origin: undefined,
      destination: undefined,
      estimatedArrival: undefined,
      actualArrival: undefined,
      vesselName: undefined
    }));
  }

  /**
   * Map API status to ContainerStatus status
   */
  private mapStatus(apiStatus: string): ContainerStatus['status'] {
    const statusMap: Record<string, ContainerStatus['status']> = {
      'ACTIVE': 'In Transit',
      'INACTIVE': 'At Port',
      'DELIVERED': 'Delivered',
      'CUSTOMS_HOLD': 'Customs Hold'
    };
    return statusMap[apiStatus] || 'In Transit';
  }

  /**
   * Search by container number (full search, not type-ahead)
   */
  searchByContainerNumber(containerNumber: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.hideTypeAhead();
    
    if (!containerNumber || containerNumber.trim().length === 0) {
      this.isLoading.set(false);
      this.error.set('Please enter a container number.');
      return;
    }

    this.searchContainersAPI(containerNumber.trim()).subscribe({
      next: (results) => {
        this.searchResults.set(results);
        this.isLoading.set(false);
        
        if (results.length === 0) {
          this.error.set('No containers found with the provided container number.');
        }
      },
      error: (error) => {
        this.isLoading.set(false);
        this.error.set('Error searching containers. Please try again.');
        console.error('Search error:', error);
      }
    });
  }

  /**
   * Select container from type-ahead dropdown
   */
  selectContainer(container: ContainerStatus): void {
    this.searchResults.set([container]);
    this.hideTypeAhead();
    this.error.set(null);
  }

  searchByBookingNumber(bookingNumber: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.hideTypeAhead();
    
    if (!bookingNumber || bookingNumber.trim().length === 0) {
      this.isLoading.set(false);
      this.error.set('Please enter a booking number.');
      return;
    }

    // TODO: Implement booking number API when available
    // For now, return empty results with error message
    this.isLoading.set(false);
    this.searchResults.set([]);
    this.error.set('Booking number search is not yet implemented.');
  }

  searchByBlNumber(blNumber: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.hideTypeAhead();
    
    if (!blNumber || blNumber.trim().length === 0) {
      this.isLoading.set(false);
      this.error.set('Please enter a BL number.');
      return;
    }

    // TODO: Implement BL number API when available
    // For now, return empty results with error message
    this.isLoading.set(false);
    this.searchResults.set([]);
    this.error.set('BL number search is not yet implemented.');
  }

  clearSearch(): void {
    this.searchResults.set([]);
    this.error.set(null);
    this.typeAheadResults.set([]);
    this.showTypeAhead.set(false);
  }
}
