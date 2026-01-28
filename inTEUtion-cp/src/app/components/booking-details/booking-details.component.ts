
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingDetails, ContainerWithEvents, EventHeader } from '../../services/container-tracking.service';

import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-booking-details',
  imports: [CommonModule, TranslateModule],
  templateUrl: './booking-details.component.html',
  styleUrl: './booking-details.component.css'
})
export class BookingDetailsComponent {
  @Input() bookingDetails: BookingDetails | null = null;
  @Input() containers: ContainerWithEvents[] = [];
  @Input() isLoading: boolean = false;

  formatDate(dateString: string | undefined): string {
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

  getEventStatusClass(eventCode: string): string {
    // Map event codes to status classes
    const statusMap: Record<string, string> = {
      'OFO': 'status-in-transit',
      'DSO': 'status-at-port',
      'EMM': 'status-delivered',
      'CUSTOMS_HOLD': 'status-customs-hold'
    };
    return statusMap[eventCode] || 'status-in-transit';
  }

  getEventIcon(eventCode: string): string {
    const iconMap: Record<string, string> = {
      'OFO': '🚢',
      'DSO': '⚓',
      'EMM': '✅',
      'CUSTOMS_HOLD': '⚠️'
    };
    return iconMap[eventCode] || '📦';
  }
}
