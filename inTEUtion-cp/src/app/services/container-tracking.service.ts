import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject, debounceTime, distinctUntilChanged, switchMap, catchError, of, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ContainerStatus {
  id: string; // This is equipmentId as string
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
  equipmentId?: number; // Store equipment ID for fetching events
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

// Event Header Interfaces
export interface EventHeader {
  id: number;
  eventId: number;
  eventName: string;
  eventCode: string;
  eventDescription: string;
  eventDate: string;
  bookingId: number | null;
  equipmentId: number;
  equipmentNumber: string;
  equipmentType: string;
  bookingNumber: string | null;
  bookingOfficialNumber: string | null;
  vesselName: string | null;
  vesselCode: string | null;
  voyage: string | null;
  portName: string | null;
  portCode: string | null;
  officeName: string | null;
  officeCode: string | null;
  yardName: string | null;
  yardCode: string | null;
  [key: string]: any;
}

export interface EventHeadersResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: EventHeader[];
  summary: any;
}

// Booking Details Interfaces
export interface BookingDetails {
  id: number;
  number: string;
  officialNumber?: string;
  bookingDate: string;
  status: string;
  hazStatus?: string;
  isLaden: boolean;
  partyName?: string;
  shipperName?: string;
  consigneeName?: string;
  quotationNumber?: string;
  quotationOfficialNumber?: string;
  lineCode?: string;
  polOfficeName?: string;
  polOfficeCode?: string;
  podOfficeName?: string;
  podOfficeCode?: string;
  polName?: string;
  polCode?: string;
  polTerminalCode?: string;
  podName?: string;
  podCode?: string;
  podTerminalCode?: string;
  vesselName?: string;
  voyage?: string;
  stuffingType?: string;
  deStuffingType?: string;
  quotationValidFrom?: string;
  quotationValidTo?: string;
  route?: { routeName: string }[];
  licdName?: string;
  licdCode?: string;
  licdPolTransMode?: string;
  dicdName?: string;
  dicdCode?: string;
  dicdPodTransMode?: string;
  [key: string]: any;
}

// Container with Events
export interface ContainerWithEvents {
  containerNumber: string;
  containerType: string;
  equipmentId: number;
  events: EventHeader[];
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

  // Booking details signals
  private bookingDetails = signal<BookingDetails | null>(null);
  private containersWithEvents = signal<ContainerWithEvents[]>([]);
  private isLoadingBooking = signal<boolean>(false);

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

  getBookingDetailsSignal() {
    return this.bookingDetails.asReadonly();
  }

  getContainersWithEvents() {
    return this.containersWithEvents.asReadonly();
  }

  getIsLoadingBooking() {
    return this.isLoadingBooking.asReadonly();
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
      equipmentId: equipment.id, // Store equipment ID for fetching events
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
   * Get equipment events by equipment ID
   */
  getEquipmentEvents(equipmentId: number): Observable<EventHeadersResponse> {
    const params = new HttpParams()
      .set('equipmentId', equipmentId.toString())
      .set('paginate', 'true')
      .set('limit', '10')
      .set('offset', '0');

    const url = `${environment.baseUrl}core/events/v1/event-headers/`;

    return this.http.get<EventHeadersResponse>(url, {
      params,
      headers: {
        'Accept': 'application/json, text/plain, */*'
      },
      withCredentials: true
    }).pipe(
      catchError((error) => {
        console.error('Error fetching equipment events:', error);
        return of({ count: 0, next: null, previous: null, results: [], summary: null });
      })
    );
  }

  /**
   * Get booking details by booking ID
   */
  getBookingDetails(bookingId: number): Observable<BookingDetails> {
    const url = `${environment.baseUrl}exim/bookings/v1/booking/${bookingId}/`;

    return this.http.get<BookingDetails>(url, {
      headers: {
        'Accept': 'application/json, text/plain, */*'
      },
      withCredentials: true
    }).pipe(
      catchError((error) => {
        console.error('Error fetching booking details:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Fetch booking details and events for a container
   */
  fetchContainerBookingDetails(equipmentId: number, containerMetadata?: ContainerStatus): void {
    this.isLoadingBooking.set(true);

    // Get events first to find booking ID
    this.getEquipmentEvents(equipmentId).subscribe({
      next: (eventsResponse) => {
        const events = eventsResponse.results || [];

        if (events.length === 0) {
          if (containerMetadata) {
            // Create a container with empty events using the metadata
            const containerInfo: ContainerWithEvents = {
              containerNumber: containerMetadata.containerNumber,
              containerType: containerMetadata.containerType,
              equipmentId: equipmentId,
              events: []
            };
            this.containersWithEvents.set([containerInfo]);
          }

          this.isLoadingBooking.set(false);
          return;
        }

        // Get unique booking IDs from events
        const bookingIds = [...new Set(events
          .map(e => e.bookingId)
          .filter(id => id !== null && id !== undefined)
        )] as number[];

        // Get container info from first event
        const firstEvent = events[0];
        const containerInfo: ContainerWithEvents = {
          containerNumber: firstEvent.equipmentNumber,
          containerType: firstEvent.equipmentType,
          equipmentId: firstEvent.equipmentId,
          events: events
        };

        // Fetch booking details if booking ID exists
        if (bookingIds.length > 0) {
          this.containersWithEvents.set([containerInfo]);
          const bookingId = bookingIds[0]; // Use first booking ID
          this.getBookingDetails(bookingId).subscribe({
            next: (booking) => {
              this.bookingDetails.set(booking);
              this.isLoadingBooking.set(false);
            },
            error: (error) => {
              console.error('Error fetching booking details:', error);
              this.isLoadingBooking.set(false);
            }
          });
        } else {
          this.isLoadingBooking.set(false);
          this.error.set('TRACKING_PAGE.ERRORS.NO_BOOKING_FOUND');
        }
      },
      error: (error) => {
        console.error('Error fetching events:', error);
        this.isLoadingBooking.set(false);
      }
    });
  }

  /**
   * Search by container number (full search, not type-ahead)
   */
  searchByContainerNumber(containerNumber: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.hideTypeAhead();
    this.bookingDetails.set(null);
    this.containersWithEvents.set([]);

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
        } else {
          // Fetch booking details for the first container
          const firstContainer = results[0];
          // Get equipment ID from container
          const equipmentId = firstContainer.equipmentId || parseInt(firstContainer.id, 10);
          if (equipmentId && !isNaN(equipmentId)) {
            this.fetchContainerBookingDetails(equipmentId, firstContainer);
          }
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
    this.bookingDetails.set(null);
    this.containersWithEvents.set([]);

    // Fetch booking details for selected container
    const equipmentId = container.equipmentId || parseInt(container.id, 10);
    if (equipmentId && !isNaN(equipmentId)) {
      this.fetchContainerBookingDetails(equipmentId, container);
    }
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
    this.bookingDetails.set(null);
    this.containersWithEvents.set([]);
  }
}
