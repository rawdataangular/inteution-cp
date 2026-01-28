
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
      // Discharge Events
      'EMD': '⚓',
      'IFD': '⚓',
      'IFO': '⚓',
      'TSF': '⚓',
      'TSM': '⚓',

      // EMM/DMM Events (Empty Return)
      'DMM': '✅',
      'EMM': '✅',

      // Inbound Events
      'DCO': '🚚',
      'EMY': '🚚',
      'SED': '🚚',

      // Onboard Movements
      'BEM': '🚢',
      'BFF': '🚢',
      'TEM': '🚢',
      'TFF': '🚢',

      // Outbound Events
      'OEM': '📤',
      'OFO': '📤',

      // Shipper Events
      'DSO': '📦',
      'ESO': '📦',

      // Other
      'CUSTOMS_HOLD': '⚠️'
    };
    return iconMap[eventCode] || '📦';
  }

  sortEvents(events: EventHeader[]): EventHeader[] {
    if (!events) return [];
    return [...events].sort((a, b) => {
      // Sort descending (newest first)
      const dateA = new Date(a.eventDate).getTime();
      const dateB = new Date(b.eventDate).getTime();
      return dateB - dateA;
    });
  }
  showDownloadMenu: boolean = false;
  showShareMenu: boolean = false;

  toggleDownloadMenu(event: Event) {
    event.stopPropagation();
    this.showDownloadMenu = !this.showDownloadMenu;
    this.showShareMenu = false;
  }

  toggleShareMenu(event: Event) {
    event.stopPropagation();
    this.showShareMenu = !this.showShareMenu;
    this.showDownloadMenu = false;
  }

  // Close menus when clicking outside (handled by simpler logic for now, usually needs host listener)
  closeMenus() {
    this.showDownloadMenu = false;
    this.showShareMenu = false;
  }

  async downloadImage() {
    this.closeMenus();
    if (typeof document === 'undefined') return;

    // Dynamically import html2canvas to avoid SSR issues if any
    const html2canvas = (await import('html2canvas')).default;

    const element = document.querySelector('.booking-details-section') as HTMLElement;
    if (!element) return;

    html2canvas(element).then(canvas => {
      const link = document.createElement('a');
      link.download = `Booking_${this.bookingDetails?.number || 'Details'}.png`;
      link.href = canvas.toDataURL();
      link.click();
    });
  }

  async downloadPDF() {
    this.closeMenus();
    if (typeof document === 'undefined') return;

    const html2canvas = (await import('html2canvas')).default;
    const { jsPDF } = await import('jspdf');

    const element = document.querySelector('.booking-details-section') as HTMLElement;
    if (!element) return;

    html2canvas(element).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Booking_${this.bookingDetails?.number || 'Details'}.pdf`);
    });
  }

  async downloadExcel() {
    this.closeMenus();
    if (!this.bookingDetails) return;

    const XLSX = await import('xlsx');

    const wb = XLSX.utils.book_new();

    // 1. Booking Details Sheet
    const bookingData = [
      ['Booking Reference', this.bookingDetails.number],
      ['Status', this.bookingDetails.status],
      ['Booking Date', this.formatDate(this.bookingDetails.bookingDate)],
      ['Official Number', this.bookingDetails.officialNumber],
      ['Line', this.bookingDetails.lineCode],
      ['Port of Loading', `${this.bookingDetails.polName} (${this.bookingDetails.polCode})`],
      ['Port of Discharge', `${this.bookingDetails.podName} (${this.bookingDetails.podCode})`],
      ['Vessel', this.bookingDetails.vesselName],
      ['Voyage', this.bookingDetails.voyage],
      ['Shipper', this.bookingDetails.shipperName],
      ['Consignee', this.bookingDetails.consigneeName]
    ];

    const wsBooking = XLSX.utils.aoa_to_sheet(bookingData);
    XLSX.utils.book_append_sheet(wb, wsBooking, 'Booking Details');

    // 2. Container Tracking Sheets
    this.containers.forEach(container => {
      const eventsData = container.events.map(event => ({
        'Event Code': event.eventCode,
        'Event Name': event.eventName,
        'Date': this.formatDate(event.eventDate),
        'Office': event.officeName || '-',
        'Port': event.portName || '-',
        'Vessel': event.vesselName || '-',
        'Voyage': event.voyage || '-'
      }));

      const wsContainer = XLSX.utils.json_to_sheet(eventsData);
      // Sheet names max length is 31 chars in Excel
      const sheetName = (container.containerNumber || 'Container').substring(0, 31);
      XLSX.utils.book_append_sheet(wb, wsContainer, sheetName);
    });

    XLSX.writeFile(wb, `Booking_${this.bookingDetails.number}.xlsx`);
  }

  shareMail() {
    this.closeMenus();
    if (!this.bookingDetails) return;

    const subject = `Booking Details: ${this.bookingDetails.number}`;
    const body = `Please check the details for Booking ${this.bookingDetails.number}.\n\nStatus: ${this.bookingDetails.status}\nPOL: ${this.bookingDetails.polName}\nPOD: ${this.bookingDetails.podName}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  shareWhatsApp() {
    this.closeMenus();
    if (!this.bookingDetails) return;

    const text = `Check out this shipment: Booking ${this.bookingDetails.number} is currently ${this.bookingDetails.status}. From ${this.bookingDetails.polCode} to ${this.bookingDetails.podCode}.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }
}
