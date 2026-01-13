import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContainerTrackingService, ContainerStatus } from '../../services/container-tracking.service';

@Component({
  selector: 'app-container-tracking',
  imports: [CommonModule, FormsModule],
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

  onSearchTypeChange(type: 'container' | 'booking' | 'bl'): void {
    this.searchType.set(type);
    this.searchValue.set('');
    this.trackingService.clearSearch();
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

  onClear(): void {
    this.searchValue.set('');
    this.trackingService.clearSearch();
  }

  getStatusClass(status: ContainerStatus['status']): string {
    const statusMap: Record<ContainerStatus['status'], string> = {
      'In Transit': 'status-in-transit',
      'At Port': 'status-at-port',
      'Delivered': 'status-delivered',
      'Customs Hold': 'status-customs-hold'
    };
    return statusMap[status] || '';
  }

  getStatusIcon(status: ContainerStatus['status']): string {
    const iconMap: Record<ContainerStatus['status'], string> = {
      'In Transit': '🚢',
      'At Port': '⚓',
      'Delivered': '✅',
      'Customs Hold': '⚠️'
    };
    return iconMap[status] || '';
  }

  formatDate(dateString?: string): string {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  getSearchPlaceholder(): string {
    const placeholders = {
      container: 'Enter Container Number (e.g., MSKU1234567)',
      booking: 'Enter Booking Number (e.g., BK2024001)',
      bl: 'Enter BL Number (e.g., BL2024001)'
    };
    return placeholders[this.searchType()];
  }
}
