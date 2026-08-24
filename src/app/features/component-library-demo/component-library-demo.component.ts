import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  KeuButtonComponent,
  KeuAlertComponent,
  KeuInputComponent,
  KeuCheckboxComponent,
  KeuRadioComponent,
  KeuToggleComponent,
  KeuSelectComponent,
  KeuTextareaComponent,
  KeuBadgeComponent,
  KeuChipComponent,
  KeuAvatarComponent,
  KeuAvatarGroupComponent,
  KeuIconComponent,
  KeuDividerComponent,
  KeuProgressBarComponent,
  KeuProgressCircleComponent,
  KeuSliderComponent,
  KeuRatingComponent,
  KeuPaginationComponent,
  KeuDatepickerComponent,
  KeuBreadcrumbComponent,
  KeuTabsComponent,
  KeuTooltipComponent,
  KeuTableComponent,
  KeuDropdownComponent,
  KeuAutocompleteComponent,
  KeuModalComponent,
  KeuTreeSelectComponent,
  KeuLinkComponent,
  KeuButtonGroupComponent
} from '@danarakca/keu-ui';

@Component({
  selector: 'app-component-library-demo',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule, 
    FormsModule,
    KeuButtonComponent,
    KeuAlertComponent,
    KeuInputComponent,
    KeuCheckboxComponent,
    KeuRadioComponent,
    KeuToggleComponent,
    KeuSelectComponent,
    KeuTextareaComponent,
    KeuBadgeComponent,
    KeuChipComponent,
    KeuAvatarComponent,
    KeuAvatarGroupComponent,
    KeuIconComponent,
    KeuDividerComponent,
    KeuProgressBarComponent,
    KeuProgressCircleComponent,
    KeuSliderComponent,
    KeuRatingComponent,
    KeuPaginationComponent,
    KeuDatepickerComponent,
    KeuBreadcrumbComponent,
    KeuTabsComponent,
    KeuTooltipComponent,
    KeuTableComponent,
    KeuDropdownComponent,
    KeuAutocompleteComponent,
    KeuModalComponent,
    KeuTreeSelectComponent,
    KeuLinkComponent,
    KeuButtonGroupComponent
  ],
  templateUrl: './component-library-demo.component.html',
  styleUrls: ['./component-library-demo.component.scss']
})
export class ComponentLibraryDemoComponent {
  // Demo data
  inputValue = '';
  textareaValue = '';
  checkboxValue = false;
  radioValue = 'option1';
  toggleValue = false;
  sliderValue = 50;
  currentPage = 1;
  totalPages = 10;
  ratingValue = 3;
  datepickerValue: Date | null = null;
  isModalOpen = false;
  autocompleteValue = '';
  treeSelectValue: any = null;
  
  selectOptions = [
    { label: 'Option 1', value: '1' },
    { label: 'Option 2', value: '2' },
    { label: 'Option 3', value: '3' }
  ];
  selectedValue = '';

  // Breadcrumb items
  breadcrumbItems = [
    { label: 'Home', url: '/' },
    { label: 'Products', url: '/products' },
    { label: 'Details', url: '/products/details' }
  ];

  // Tab items
  tabItems = [
    { value: 'tab1', label: 'Tab 1', icon: 'home' },
    { value: 'tab2', label: 'Tab 2', icon: 'user' },
    { value: 'tab3', label: 'Tab 3', icon: 'settings' }
  ];
  activeTab = 'tab1';

  // Table data
  tableColumns = [
    { key: 'id', header: 'ID', sortable: true },
    { key: 'name', header: 'Name', sortable: true },
    { key: 'status', header: 'Status', sortable: false }
  ];
  tableData = [
    { id: 1, name: 'John Doe', status: 'Active' },
    { id: 2, name: 'Jane Smith', status: 'Inactive' },
    { id: 3, name: 'Bob Johnson', status: 'Active' }
  ];

  // Dropdown options
  dropdownOptions = [
    { label: 'Edit', value: 'edit', icon: 'edit' },
    { label: 'Delete', value: 'delete', icon: 'delete' },
    { label: 'View', value: 'view', icon: 'eye' }
  ];

  // Autocomplete options
  autocompleteOptions = [
    { label: 'Angular', value: 'angular' },
    { label: 'React', value: 'react' },
    { label: 'Vue', value: 'vue' },
    { label: 'Svelte', value: 'svelte' }
  ];

  // Button group items
  buttonGroupItems = [
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' },
    { label: 'Yearly', value: 'yearly' }
  ];
  buttonGroupValue: string | number = 'daily';

  // Tree select nodes
  treeNodes = [
    {
      label: 'Parent 1',
      value: 'p1',
      children: [
        { label: 'Child 1.1', value: 'c11' },
        { label: 'Child 1.2', value: 'c12' }
      ]
    },
    {
      label: 'Parent 2',
      value: 'p2',
      children: [
        { label: 'Child 2.1', value: 'c21' },
        { label: 'Child 2.2', value: 'c22' }
      ]
    }
  ];

  handleClick(action: string) {
    console.log(`Action: ${action}`);
  }

  openModal() {
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  onModalOpenChange(event: any) {
    // Handle boolean or extract from event
    this.isModalOpen = typeof event === 'boolean' ? event : event?.target?.value || false;
  }
}
