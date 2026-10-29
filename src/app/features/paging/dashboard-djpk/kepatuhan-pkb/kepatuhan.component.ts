import { Component, inject, signal, computed, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import {
  KeuButtonComponent,
  KeuSelectComponent,
} from '@danarakca/keu-ui';

import { CatalogueService } from '../services/catalogue.service';
import {
  PkbFilterState,
  KendaraanAktifPerGolongan,
  ProvinsiOption,
  PemdaOption,
  TanggalTarikOption,
  TrenBulananChart,
  TrenBulananSeries,
  GOLONGAN_LABELS,
  GolonganKendaraan,
  FilterOption,
  MonitoringGrowth,
  KomparasiKepatuhan,
  RincianKepatuhan,
} from '../models/catalogue.model';

@Component({
  selector: 'app-kepatuhan',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    KeuButtonComponent,
    KeuSelectComponent,
    NgxEchartsDirective,
  ],
  providers: [provideEchartsCore({ echarts })],
  templateUrl: './kepatuhan.component.html',
  styleUrls: ['./kepatuhan.component.scss'],
})
export class KepatuhanComponent implements OnInit, OnDestroy {
  private readonly catalogueService = inject(CatalogueService);
  private resizeTimeout: any = null;
  private readonly NARROW_BREAKPOINT = 450; // Width threshold for scroll legend

  // ═══════════════════════════════════════════════════════════════════════════════
  // FILTER STATE
  // ═══════════════════════════════════════════════════════════════════════════════

  readonly filter = signal<PkbFilterState>({
    tanggalTarik: null,
    tahunData: null,
    provinsi: null,
    pemda: null,
    bulan: null,
    tahunAwal: 2025,
    tahunAkhir: new Date().getFullYear(),
    levelWilayah: null,
  });

  // Filter Options
  tanggalTarikOptions = signal<TanggalTarikOption[]>([]);
  tahunDataOptions = signal<number[]>([]);
  provinsiOptions = signal<ProvinsiOption[]>([]);
  pemdaOptions = signal<PemdaOption[]>([]);
  
  readonly bulanOptions: FilterOption[] = [
    { value: '1', label: 'Januari' },
    { value: '2', label: 'Februari' },
    { value: '3', label: 'Maret' },
    { value: '4', label: 'April' },
    { value: '5', label: 'Mei' },
    { value: '6', label: 'Juni' },
    { value: '7', label: 'Juli' },
    { value: '8', label: 'Agustus' },
    { value: '9', label: 'September' },
    { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' },
    { value: '12', label: 'Desember' },
  ];

  // Computed select options for keu-select
  tanggalTarikSelectOptions = computed(() => 
    this.tanggalTarikOptions().map(o => ({ value: o.value, label: o.label }))
  );

  tahunDataSelectOptions = computed(() => 
    this.tahunDataOptions().map(t => ({ value: t.toString(), label: t.toString() }))
  );

  provinsiSelectOptions = computed(() => 
    this.provinsiOptions().map(p => ({ value: p.value, label: p.label }))
  );

  pemdaSelectOptions = computed(() => 
    this.pemdaOptions().map(p => ({ value: p.value, label: p.label }))
  );

  readonly bulanSelectOptions = this.bulanOptions.map(b => ({ value: b.value, label: b.label }));

  // Model for multi-select bulan (ngModel binding)
  bulanModel: string[] = [];

  // ═══════════════════════════════════════════════════════════════════════════════
  // DATA STATE
  // ═══════════════════════════════════════════════════════════════════════════════

  kendaraanPerGolongan = signal<KendaraanAktifPerGolongan[]>([]);
  trendChart = signal<TrenBulananChart | null>(null);
  monitoringGrowth = signal<MonitoringGrowth[]>([]);
  rincianKepatuhan = signal<RincianKepatuhan[]>([]);
  komparasiKepatuhan = signal<KomparasiKepatuhan[]>([]);
  
  readonly isLoadingActiveChart = signal(false);
  readonly isLoadingTrendChart = signal(false);
  readonly isLoadingMonitoringGrowth = signal(false);
  readonly isLoadingRincianKepatuhan = signal(false);
  readonly isLoadingKomparasiKepatuhan = signal(false);
  readonly chartError = signal<string | null>(null);
  readonly trendMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  readonly trendColors = ['#275EA8', '#FCB332', '#2E7D32', '#C62828'];
  activePieOption = signal<EChartsOption>({});
  monthlyTrendOption = signal<EChartsOption>({});
  pieChartInstance: any = null;
  trendChartInstance: any = null;
  readonly chartMetricColors: Record<string, string> = {
    Lunas: '#275EA8',
    'Kend. Baru': '#FCB332',
    'Blm Lunas': '#C62828',
    'Blm Jatuh Tempo': '#2E7D32',
  };

  // ═══════════════════════════════════════════════════════════════════════════════
  // LIFECYCLE
  // ═══════════════════════════════════════════════════════════════════════════════

  ngOnInit(): void {
    this.loadFilterOptionsAndData();
  }

  ngOnDestroy(): void {
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    // Debounce resize events
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }
    this.resizeTimeout = setTimeout(() => {
      this.updatePieChartForResize();
    }, 100);
  }

  private updatePieChartForResize(): void {
    if (this.pieChartInstance && this.kendaraanPerGolongan().length > 0) {
      const width = this.pieChartInstance.getWidth();
      const isNarrow = width < this.NARROW_BREAKPOINT;
      
      // Update legend type based on width with smooth animation
      this.pieChartInstance.setOption(
        {
          legend: {
            type: isNarrow ? 'scroll' : 'plain',
          },
        },
        {
          notMerge: false,
          lazyUpdate: false,
        }
      );
      
      // Resize the chart to fit new container
      this.pieChartInstance.resize({
        animation: {
          duration: 300,
          easing: 'cubicOut',
        },
      });
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // DATA LOADING
  // ═══════════════════════════════════════════════════════════════════════════════

  private loadFilterOptionsAndData(): void {
    // Load provinsi options (independent, no need to wait)
    this.catalogueService.getProvinsiOptions().subscribe((data) => {
      this.provinsiOptions.set(data);
    });

    // Load tanggalTarik and tahunData options, then set defaults and load data
    forkJoin({
      tanggalTarik: this.catalogueService.getTanggalTarikOptions(),
      tahunData: this.catalogueService.getTahunDataOptions(),
    }).subscribe(({ tanggalTarik, tahunData }) => {
      this.tanggalTarikOptions.set(tanggalTarik);
      this.tahunDataOptions.set(tahunData);

      // Set default filter values
      // a. Tanggal tarik: latest (first item, API returns sorted desc)
      const defaultTanggalTarik = tanggalTarik.length > 0 ? tanggalTarik[0].value : null;
      
      // b. Tahun data: latest year (first item)
      const defaultTahunData = tahunData.length > 0 ? tahunData[0] : null;
      
      // c. Bulan: month-1 (e.g., October → January-September = [1,2,3,4,5,6,7,8,9])
      const currentMonth = new Date().getMonth() + 1; // 1-12
      const defaultBulan = currentMonth > 1 
        ? Array.from({ length: currentMonth - 1 }, (_, i) => i + 1) 
        : null;

      // Update bulanModel for ngModel binding
      this.bulanModel = defaultBulan ? defaultBulan.map(b => b.toString()) : [];

      this.filter.update((current) => ({
        ...current,
        tanggalTarik: defaultTanggalTarik,
        tahunData: defaultTahunData,
        bulan: defaultBulan,
      }));

      // Now load dashboard data with filter params
      this.loadDashboardData();
    });
  }

  loadDashboardData(): void {
    const currentFilter = this.filter();
    this.chartError.set(null);

    this.isLoadingActiveChart.set(true);
    this.catalogueService.getKendaraanPerGolongan(currentFilter).subscribe({
      next: data => {
        this.kendaraanPerGolongan.set(data);
        this.activePieOption.set(this.buildActivePieOption(data));
      },
      error: error => {
        this.chartError.set(this.getErrorMessage(error));
        this.isLoadingActiveChart.set(false);
      },
      complete: () => this.isLoadingActiveChart.set(false),
    });

    this.isLoadingTrendChart.set(true);
    this.catalogueService.getTrenBulananChart(currentFilter).subscribe({
      next: data => {
        this.trendChart.set(data);
        this.monthlyTrendOption.set(this.buildMonthlyTrendOption(data));
      },
      error: error => {
        this.chartError.set(this.getErrorMessage(error));
        this.isLoadingTrendChart.set(false);
      },
      complete: () => this.isLoadingTrendChart.set(false),
    });

    // Load Monitoring Growth
    this.isLoadingMonitoringGrowth.set(true);
    this.catalogueService.getMonitoringGrowth(currentFilter).subscribe({
      next: data => this.monitoringGrowth.set(data),
      error: error => {
        console.error('Error loading monitoring growth:', error);
        this.isLoadingMonitoringGrowth.set(false);
      },
      complete: () => this.isLoadingMonitoringGrowth.set(false),
    });

    // Load Rincian Kepatuhan
    this.isLoadingRincianKepatuhan.set(true);
    this.catalogueService.getRincianKepatuhan(currentFilter).subscribe({
      next: data => this.rincianKepatuhan.set(data),
      error: error => {
        console.error('Error loading rincian kepatuhan:', error);
        this.isLoadingRincianKepatuhan.set(false);
      },
      complete: () => this.isLoadingRincianKepatuhan.set(false),
    });

    // Load Komparasi Kepatuhan
    this.isLoadingKomparasiKepatuhan.set(true);
    this.catalogueService.getKomparasiKepatuhan(currentFilter).subscribe({
      next: data => this.komparasiKepatuhan.set(data),
      error: error => {
        console.error('Error loading komparasi kepatuhan:', error);
        this.isLoadingKomparasiKepatuhan.set(false);
      },
      complete: () => this.isLoadingKomparasiKepatuhan.set(false),
    });
  }

  private buildActivePieOption(data: KendaraanAktifPerGolongan[]): EChartsOption {
    const total = data.reduce((sum, item) => sum + item.jumlahKendaraan, 0);
    const formattedTotal = new Intl.NumberFormat('id-ID').format(total);
    const tahunData = this.filter().tahunData ?? new Date().getFullYear();
    
    // Build tooltip content showing all items
    const tooltipFormatter = (params: any) => {
      const currentName = params.name;
      let html = `<div style="font-weight:600;margin-bottom:8px;">Tahun ${tahunData}</div>`;
      
      data.forEach(item => {
        const value = new Intl.NumberFormat('id-ID').format(item.jumlahKendaraan);
        const percent = total > 0 ? ((item.jumlahKendaraan / total) * 100).toFixed(1) : '0.0';
        const isActive = item.label === currentName;
        const style = isActive ? 'font-weight:600;background:#333;padding:2px 4px;border-radius:3px;' : '';
        html += `<div style="${style}margin:4px 0;">● ${item.label}: ${value} (${percent}%)</div>`;
      });
      
      html += `<div style="border-top:1px solid #555;margin-top:8px;padding-top:8px;font-weight:600;">Total: ${formattedTotal}</div>`;
      return html;
    };
    
    return {
      tooltip: { 
        trigger: 'item', 
        formatter: tooltipFormatter,
        backgroundColor: 'rgba(50, 50, 50, 0.95)',
        borderColor: '#333',
        textStyle: { color: '#fff', fontSize: 13 },
        padding: [12, 16],
        confine: false,
        appendToBody: true,
        extraCssText: 'z-index: 9999; max-width: 320px; white-space: normal;',
      },
      legend: {
        type: 'plain', // Will change to 'scroll' on narrow screens via resize handler
        orient: 'horizontal',
        bottom: 0,
        left: 'center',
        width: '90%',
        itemWidth: 10,
        itemHeight: 10,
        itemGap: 12,
        textStyle: { 
          color: '#595959', 
          fontSize: 11,
          width: 180,
          overflow: 'truncate',
          ellipsis: '...',
        },
        formatter: (name: string) => name,
        // Scroll settings (used when type changes to 'scroll')
        pageButtonItemGap: 5,
        pageButtonGap: 10,
        pageIconSize: 12,
        pageTextStyle: { color: '#595959', fontSize: 11 },
        animationDurationUpdate: 300,
      },
      color: ['#275EA8', '#FCB332', '#2E7D32', '#C62828', '#7B1FA2', '#795548', '#E91E63', '#9E9E9E', '#CDDC39'],
      animation: true,
      animationDuration: 300,
      animationDurationUpdate: 300,
      series: [
        {
          type: 'pie',
          radius: ['30%', '55%'],
          center: ['50%', '40%'],
          avoidLabelOverlap: true,
          label: {
            show: true,
            position: 'inside',
            formatter: (params: any) => {
              // Only show percentage if slice is big enough (> 3%)
              if (params.percent >= 3) {
                return `${params.percent.toFixed(1)}%`;
              }
              return '';
            },
            fontSize: 11,
            fontWeight: 'bold',
            color: '#fff',
            textShadowColor: 'rgba(0, 0, 0, 0.3)',
            textShadowBlur: 2,
          },
          labelLine: {
            show: false,
          },
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
          emphasis: {
            label: {
              show: true,
              fontSize: 12,
              fontWeight: 'bold',
            },
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.2)',
            },
          },
          data: data.map(item => ({ name: item.label, value: item.jumlahKendaraan })),
        },
        // Invisible pie for center label
        {
          type: 'pie',
          radius: ['0%', '0%'],
          center: ['50%', '40%'],
          silent: true,
          label: {
            show: true,
            position: 'center',
            formatter: `{title|Total}\n{value|${formattedTotal}}`,
            rich: {
              title: {
                fontSize: 13,
                color: '#595959',
                padding: [0, 0, 4, 0],
              },
              value: {
                fontSize: 18,
                fontWeight: 'bold',
                color: '#262626',
              },
            },
          },
          labelLine: { show: false },
          data: [{ value: 0, name: '' }],
        },
      ],
    };
  }

  private buildMonthlyTrendOption(chart: TrenBulananChart): EChartsOption {
    // Colors matching reference exactly: Green (Lunas), Pink/Red (Belum Lunas), Blue (Kendaraan Baru)
    const colorMap: Record<string, string> = {
      'Lunas': '#81C784',        // Light green
      'Belum Lunas': '#E57373',  // Light red/pink
      'Kendaraan Baru': '#64B5F6', // Light blue
    };

    // Get unique years from the data
    const years = [...new Set(chart.series.map(s => s.stack))].sort();
    const numYears = years.length;
    
    // Category names matching service transformation
    const categoryNames = ['Lunas', 'Belum Lunas', 'Kendaraan Baru'];
    
    // Build x-axis data with year labels: ["2025", "2026", "2025", "2026", ...]
    const xAxisData: string[] = [];
    this.trendMonths.forEach(() => {
      years.forEach(year => {
        xAxisData.push(year);
      });
    });

    // Transform data for side-by-side bars with year labels
    const transformedSeries = categoryNames.map(categoryName => {
      const data: number[] = [];
      this.trendMonths.forEach((_, monthIndex) => {
        years.forEach(year => {
          const seriesItem = chart.series.find(s => s.name === categoryName && s.stack === year);
          data.push(seriesItem?.data[monthIndex] ?? 0);
        });
      });
      return {
        name: categoryName,
        type: 'bar' as const,
        stack: 'total',
        barWidth: 25,  // Wider bars
        barGap: '10%', // Small gap between year bars
        barCategoryGap: '35%', // Gap between month groups
        data: data,
        itemStyle: { color: colorMap[categoryName] ?? '#999' },
        emphasis: { focus: 'series' as const },
      };
    });

    return {
      tooltip: { 
        trigger: 'axis', 
        axisPointer: { type: 'shadow' },
        formatter: (params: any) => {
          if (!Array.isArray(params) || params.length === 0) return '';
          const idx = params[0]?.dataIndex ?? 0;
          const monthIdx = Math.floor(idx / numYears);
          const yearIdx = idx % numYears;
          const month = this.trendMonths[monthIdx] || '';
          const year = years[yearIdx] || '';
          
          let html = `<div style="font-weight:600;margin-bottom:8px;">${month} ${year}</div>`;
          params.forEach((p: any) => {
            const value = new Intl.NumberFormat('id-ID').format(p.value || 0);
            html += `<div>${p.marker} ${p.seriesName}: ${value}</div>`;
          });
          return html;
        }
      },
      legend: {
        type: 'plain',
        orient: 'horizontal',
        top: 10,
        right: 20,
        itemWidth: 14,
        itemHeight: 14,
        itemGap: 20,
        textStyle: { color: '#595959', fontSize: 12 },
        data: categoryNames,
      },
      grid: { left: 70, right: 20, top: 40, bottom: 60, containLabel: true },
      xAxis: [
        {
          type: 'category',
          data: xAxisData,
          axisLabel: { 
            color: '#595959', 
            fontSize: 10,
            interval: 0,
            rotate: 0,
            margin: 8,
          },
          axisTick: { 
            show: true,
            alignWithLabel: true,
            length: 3,
          },
          axisLine: { lineStyle: { color: '#e4e8ec' } },
        },
        {
          type: 'category',
          // Create data array where month appears at center of each group
          data: this.trendMonths.flatMap(month => {
            if (numYears === 2) {
              return ['', month]; // Show month under second bar (between 2025-2026)
            }
            const arr = new Array(numYears).fill('');
            arr[Math.floor(numYears / 2)] = month;
            return arr;
          }),
          position: 'bottom',
          offset: 20,
          axisLabel: { 
            color: '#333',
            fontSize: 12,
            fontWeight: 'bold' as const,
            interval: 0,
            formatter: (value: string) => value, // Only show non-empty values
            margin: 4,
            align: 'right' as const, // Align right to shift label left (toward center)
          },
          axisTick: { show: false },
          axisLine: { show: false },
        }
      ],
      yAxis: { 
        type: 'value', 
        axisLabel: { 
          color: '#595959',
          formatter: (value: number) => new Intl.NumberFormat('id-ID').format(value),
        }, 
        splitLine: { lineStyle: { type: 'dashed', color: '#e4e8ec' } },
      },
      series: transformedSeries,
    };
  }

  activeTotal(): number {
    return this.kendaraanPerGolongan().reduce((total, item) => total + item.jumlahKendaraan, 0);
  }

  pieStartAngle(index: number): number {
    const total = this.activeTotal();
    if (!total) return -Math.PI / 2;
    const preceding = this.kendaraanPerGolongan()
      .slice(0, index)
      .reduce((sum, item) => sum + item.jumlahKendaraan, 0);
    return -Math.PI / 2 + (preceding / total) * Math.PI * 2;
  }

  pieEndAngle(index: number): number {
    const total = this.activeTotal();
    return this.pieStartAngle(index) + (total ? this.kendaraanPerGolongan()[index].jumlahKendaraan / total : 0) * Math.PI * 2;
  }

  pieSlicePath(index: number): string {
    const cx = 190;
    const cy = 150;
    const radius = 112;
    const start = this.pieStartAngle(index);
    const end = this.pieEndAngle(index);
    const largeArc = end - start > Math.PI ? 1 : 0;
    const x1 = cx + radius * Math.cos(start);
    const y1 = cy + radius * Math.sin(start);
    const x2 = cx + radius * Math.cos(end);
    const y2 = cy + radius * Math.sin(end);
    return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  }

  pieColor(index: number): string {
    const colors = ['#275EA8', '#FCB332', '#2E7D32', '#C62828', '#7B1FA2', '#00838F', '#EF6C00', '#5D4037', '#546E7A'];
    return colors[index % colors.length];
  }

  piePercent(value: number): string {
    const total = this.activeTotal();
    return total ? `${((value / total) * 100).toFixed(1)}%` : '0%';
  }

  trendChartSeries(): TrenBulananSeries[] {
    return this.trendChart()?.series ?? [];
  }

  trendYears(): string[] {
    return [...new Set(this.trendChartSeries().map(series => series.stack))];
  }

  trendSeriesForYear(year: string): TrenBulananSeries[] {
    return this.trendChartSeries().filter(series => series.stack === year);
  }

  trendMaxStacked(): number {
    return Math.max(...this.trendMonths.map((_, monthIndex) =>
      this.trendYears().reduce((maximum, year) => {
        const total = this.trendSeriesForYear(year).reduce((sum, series) => sum + (series.data[monthIndex] ?? 0), 0);
        return Math.max(maximum, total);
      }, 0),
    ), 0);
  }

  trendChartY(value: number): number {
    const maximum = this.trendMaxStacked();
    return maximum ? 250 - (value / maximum) * 210 : 250;
  }

  trendBarX(yearIndex: number, monthIndex: number): number {
    const yearCount = Math.max(this.trendYears().length, 1);
    const groupWidth = 52;
    const groupGap = 6;
    const monthX = 62 + monthIndex * (668 / 12);
    const totalWidth = yearCount * groupWidth + (yearCount - 1) * groupGap;
    return monthX + (668 / 12 - totalWidth) / 2 + yearIndex * (groupWidth + groupGap);
  }

  trendBarWidth(): number {
    const yearCount = Math.max(this.trendYears().length, 1);
    return Math.min(52, (668 / 12 - (yearCount - 1) * 6) / yearCount);
  }

  trendBarOffset(year: string, seriesIndex: number, monthIndex: number): number {
    return this.trendSeriesForYear(year)
      .slice(0, seriesIndex)
      .reduce((sum, series) => sum + (series.data[monthIndex] ?? 0), 0);
  }

  trendBarHeight(value: number): number {
    const maximum = this.trendMaxStacked();
    return maximum ? (value / maximum) * 210 : 0;
  }

  trendColor(seriesIndex: number): string {
    return this.trendColors[seriesIndex % this.trendColors.length];
  }

  trendLegendLabel(series: TrenBulananSeries): string {
    return `${series.stack} · ${series.name}`;
  }

  formatCompactNumber(value: number): string {
    return new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }

  getSelectedBulanLabel(): string {
    const bulan = this.filter().bulan;
    if (!bulan || bulan.length === 0) {
      return 'Desember';
    }
    if (bulan.length === 1) {
      return this.bulanOptions[bulan[0] - 1]?.label || 'Desember';
    }
    // For multiple months, show last selected month
    const lastBulan = Math.max(...bulan);
    return this.bulanOptions[lastBulan - 1]?.label || 'Desember';
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Gagal memuat data chart.';
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // CHART HANDLERS
  // ═══════════════════════════════════════════════════════════════════════════════

  onPieChartInit(chartInstance: any): void {
    this.pieChartInstance = chartInstance;
  }

  onTrendChartInit(chartInstance: any): void {
    this.trendChartInstance = chartInstance;
  }

  downloadTrendChart(): void {
    if (!this.trendChartInstance) {
      console.warn('Chart instance not available');
      return;
    }
    
    const dataUrl = this.trendChartInstance.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: '#fff',
    });
    
    const link = document.createElement('a');
    link.download = `tren-bulanan-${this.filter().tahunAwal ?? 'all'}-${this.filter().tahunAkhir ?? 'all'}.png`;
    link.href = dataUrl;
    link.click();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // FILTER HANDLERS
  // ═══════════════════════════════════════════════════════════════════════════════

  onFilterChange(field: keyof PkbFilterState, value: any): void {
    this.filter.update((current) => ({
      ...current,
      [field]: value,
    }));

    if (field === 'provinsi' && value) {
      this.catalogueService.getPemdaOptions(value).subscribe((data) => {
        this.pemdaOptions.set(data);
        this.filter.update((current) => ({ ...current, pemda: null }));
      });
    }
  }

  onBulanChange(values: any): void {
    // Handle multi-select values from ngModel
    const valuesArray = Array.isArray(values) ? values : (values ? [values] : []);
    const bulanNumbers = valuesArray.length > 0 ? valuesArray.map((v: string) => +v) : null;
    this.filter.update((current) => ({
      ...current,
      bulan: bulanNumbers,
    }));
  }

  onApplyFilter(): void {
    this.loadDashboardData();
  }

  onResetFilter(): void {
    // Get default values same as initialization
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    const defaultBulan = currentMonth > 1 
      ? Array.from({ length: currentMonth - 1 }, (_, i) => i + 1) 
      : null;
    
    // Reset bulanModel for ngModel binding
    this.bulanModel = defaultBulan ? defaultBulan.map(b => b.toString()) : [];
    
    this.filter.set({
      tanggalTarik: this.tanggalTarikOptions().length > 0 ? this.tanggalTarikOptions()[0].value : null,
      tahunData: this.tahunDataOptions().length > 0 ? this.tahunDataOptions()[0] : null,
      provinsi: null,
      pemda: null,
      bulan: defaultBulan,
      tahunAwal: 2025,
      tahunAkhir: currentYear,
      levelWilayah: null,
    });
    this.pemdaOptions.set([]);
    this.loadDashboardData();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // FORMATTERS
  // ═══════════════════════════════════════════════════════════════════════════════

  formatNumber(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('id-ID').format(value);
  }

  formatPercent(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return `${value.toFixed(2)}%`;
  }

  formatGrowth(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    const prefix = value > 0 ? '+' : '';
    return `${prefix}${value.toFixed(2)}%`;
  }

  getGrowthClass(value: number | null | undefined): string {
    if (value === null || value === undefined) return '';
    if (value > 0) return 'text-success';
    if (value < 0) return 'text-danger';
    return '';
  }

  isSubCategory(kategori: string): boolean {
    return kategori.startsWith('a.') || kategori.startsWith('b.') || kategori.startsWith('c.');
  }

  getKomparasiTahunAkhir(): number {
    const data = this.komparasiKepatuhan();
    if (data.length > 0) {
      return data[0].tahunAwal + 1;
    }
    return (this.filter().tahunAwal ?? new Date().getFullYear()) + 1;
  }

  getGolonganLabel(golongan: GolonganKendaraan): string {
    return GOLONGAN_LABELS[golongan] || golongan;
  }
}
