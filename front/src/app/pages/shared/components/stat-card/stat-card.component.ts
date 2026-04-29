import { Component, Input } from '@angular/core'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card" [class]="variant">
      <div class="stat-icon" [style.background]="iconBackground">
        <span>{{ icon }}</span>
      </div>
      <div class="stat-info">
        <p class="stat-label">{{ label }}</p>
        <h3 class="stat-value">{{ value }}</h3>
        <div class="stat-meta" *ngIf="meta">
          {{ meta }}
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./stat-card.component.scss']
})
export class StatCardComponent {
  @Input() icon = '📊'
  @Input() label = 'Label'
  @Input() value: string | number = '0'
  @Input() meta?: string
  @Input() variant: 'default' | 'success' | 'warning' | 'danger' = 'default'
  @Input() iconBackground?: string

  ngOnInit() {
    if (!this.iconBackground) {
      this.iconBackground = this.getDefaultBackground()
    }
  }

  private getDefaultBackground(): string {
    const colors: { [key: string]: string } = {
      'default': 'rgba(212, 168, 67, 0.15)',
      'success': 'rgba(39, 174, 96, 0.15)',
      'warning': 'rgba(243, 156, 18, 0.15)',
      'danger': 'rgba(231, 76, 60, 0.15)'
    }
    return colors[this.variant] || colors['default']
  }
}
