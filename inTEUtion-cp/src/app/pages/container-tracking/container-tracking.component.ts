import { Component, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContainerTrackingService, ContainerStatus } from '../../services/container-tracking.service';
import { BookingDetailsComponent } from '../../components/booking-details/booking-details.component';

import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-container-tracking',
  imports: [CommonModule, FormsModule, BookingDetailsComponent, TranslateModule],
  templateUrl: './container-tracking.component.html',
  styleUrl: './container-tracking.component.css'
})
export class ContainerTrackingComponent {
  private trackingService = inject(ContainerTrackingService);

  searchType = signal<'container' | 'booking' | 'bl'>('container');
  searchValue = signal<string>('');

  searchResults = this.trackingService.getSearchResults();
  isLoading = this.trackingService.getIsLoading();
  error = this.trackingService.getError();
  typeAheadResults = this.trackingService.getTypeAheadResults();
  showTypeAhead = this.trackingService.getShowTypeAhead();

  // Booking details
  bookingDetails = this.trackingService.getBookingDetailsSignal();
  containersWithEvents = this.trackingService.getContainersWithEvents();
  isLoadingBooking = this.trackingService.getIsLoadingBooking();

  constructor() {
    // Watch for search value changes and trigger type-ahead for container search
    effect(() => {
      const value = this.searchValue();
      const type = this.searchType();

      if (type === 'container' && value && value.length >= 2) {
        this.trackingService.searchTypeAhead(value);
      } else if (type === 'container') {
        this.trackingService.hideTypeAhead();
      }
    });
  }

  onSearchTypeChange(type: 'container' | 'booking' | 'bl'): void {
    this.searchType.set(type);
    this.searchValue.set('');
    this.trackingService.clearSearch();
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchValue.set(value);
  }

  onSearch(): void {
    const value = this.searchValue().trim();

    if (!value) {
      return;
    }

    const type = this.searchType();

    switch (type) {
      case 'container':
        this.trackingService.searchByContainerNumber(value);
        break;
      case 'booking':
        this.trackingService.searchByBookingNumber(value);
        break;
      case 'bl':
        this.trackingService.searchByBlNumber(value);
        break;
    }
  }

  onSelectContainer(container: ContainerStatus): void {
    this.searchValue.set(container.containerNumber);
    this.trackingService.selectContainer(container);
  }

  onClear(): void {
    this.searchValue.set('');
    this.trackingService.clearSearch();
  }

  onInputFocus(): void {
    // Show type-ahead if there are results and value exists
    if (this.searchValue() && this.typeAheadResults().length > 0) {
      this.trackingService.getShowTypeAhead();
    }
  }

  onInputBlur(): void {
    // Hide type-ahead after a small delay to allow click events
    setTimeout(() => {
      this.trackingService.hideTypeAhead();
    }, 200);
  }

  getStatusClass(status: ContainerStatus['status']): string {
    const statusMap: Record<ContainerStatus['status'], string> = {
      'In Transit': 'status-in-transit',
      'At Port': 'status-at-port',
      'Delivered': 'status-delivered',
      'Customs Hold': 'status-customs-hold',
      'ACTIVE': 'status-in-transit',
      'INACTIVE': 'status-at-port'
    };
    return statusMap[status] || '';
  }

  getStatusIcon(status: ContainerStatus['status']): string {
    const iconMap: Record<ContainerStatus['status'], string> = {
      'In Transit': '🚢',
      'At Port': '⚓',
      'Delivered': '✅',
      'Customs Hold': '⚠️',
      'ACTIVE': '🚢',
      'INACTIVE': '⚓'
    };
    return iconMap[status] || '';
  }

  formatDate(dateString?: string): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  getSearchPlaceholder(): string {
    const placeholders = {
      container: 'TRACKING_PAGE.PLACEHOLDERS.CONTAINER',
      booking: 'TRACKING_PAGE.PLACEHOLDERS.BOOKING',
      bl: 'TRACKING_PAGE.PLACEHOLDERS.BL'
    };
    return placeholders[this.searchType()];
  }
}
