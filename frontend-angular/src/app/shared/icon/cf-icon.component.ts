import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type CfIconName =
  | 'dashboard' | 'book' | 'checklist' | 'grades' | 'calendar' | 'attendance'
  | 'document' | 'bell' | 'users' | 'chat' | 'feed' | 'profile' | 'logout' | 'search';

@Component({
  selector: 'cf-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      @switch (name) {
        @case ('dashboard') { <rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/> }
        @case ('book') { <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16M8 7h8M8 11h7"/> }
        @case ('checklist') { <rect x="5" y="4" width="15" height="17" rx="2"/><path d="M9 4.5V3M16 4.5V3M9 10l1.5 1.5L13 9M14.5 11h2M9 16h7"/> }
        @case ('grades') { <path d="M12 3.5 14.7 9l6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3L9.3 9z"/> }
        @case ('calendar') { <rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h3M8 16.5h3M14.5 13h2"/> }
        @case ('attendance') { <circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.3 2.3 4.8-5"/> }
        @case ('document') { <path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1ZM14 3.5v4h4M8 12h8M8 16h8"/> }
        @case ('bell') { <path d="M18 9a6 6 0 0 0-12 0c0 7-2.5 7-2.5 9h17C20.5 16 18 16 18 9ZM10 21h4"/> }
        @case ('users') { <circle cx="9" cy="8" r="3.25"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3.2 3.2 0 0 1 0 6.2M17 14a4.7 4.7 0 0 1 3.5 4.5"/> }
        @case ('chat') { <path d="M20.5 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.5-.8L4 20l1.8-4.5A7.3 7.3 0 0 1 5 11.5 7.5 7.5 0 0 1 12.5 4h.5a7.5 7.5 0 0 1 7.5 7.5Z"/><path d="M9 12h.01M13 12h.01M17 12h.01"/> }
        @case ('feed') { <path d="M5 5h14M5 10h14M5 15h9M5 20h9"/><circle cx="18" cy="17.5" r="2.5"/> }
        @case ('profile') { <circle cx="12" cy="8" r="3.3"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/> }
        @case ('logout') { <path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10M14 16l4-4-4-4M18 12H9"/> }
        @case ('search') { <circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/> }
      }
    </svg>
  `,
  styles: [`
    :host{display:inline-flex;width:18px;height:18px;flex:none;align-items:center;justify-content:center;color:inherit;line-height:0}
    svg{display:block;width:100%;height:100%;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.7}
  `],
})
export class CfIconComponent {
  @Input({ required: true }) name!: CfIconName;
}
