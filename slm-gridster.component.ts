import { ParameterCodeService } from "./../../../shared-modules/services/list-of-value.service";
import { Output, EventEmitter, ViewChild, HostListener, ElementRef, AfterViewInit, ViewContainerRef, ComponentFactoryResolver, SimpleChanges, OnChanges, ComponentRef, ApplicationRef } from "@angular/core";
import { UntypedFormGroup } from "@angular/forms";
import { GridsterConfig, GridsterItem } from "angular-gridster2";
import { Component, OnInit, Input } from "@angular/core";
import { FieldBuilderComponent } from '@app/shared-modules/field-builder/field-builder.component';
import { GridStack, GridStackOptions, GridStackWidget } from 'gridstack';
import { GridStackItemModel } from '@app/forms-configuration/models/form-configuration.model';
import { NgGridStackOptions } from 'gridstack/dist/angular';
import { InputEventData } from "../../../../../../../src/app/shared-modules/form-render/models/form-template.model";

@Component({
  selector: 'slm-gridster',
  templateUrl: './slm-gridster.component.html',
})
export class SlmGridsterComponent implements OnChanges {
  @Input() options: GridStackOptions;
  @Input() items: Array<any>;
  @Input() form: UntypedFormGroup;
  @Input() oldForm: UntypedFormGroup;
  @Input() formConfigurationType: string;
  @Input() displayMode: boolean;
  @Input() disableDefaultValues: boolean;
  @Input() defaultValues: any = [];
  @Input() columnsGrid: number = 4;
  @Output() formReady = new EventEmitter();
  @Output() colGrid = new EventEmitter();
  @Output() onDeleteItem = new EventEmitter();
  @Output() valueChanges = new EventEmitter();
  @Output() inputBlur = new EventEmitter();
  @Output() inputFocus = new EventEmitter();
  @Input() finderCustomDisplayValueKey: string;
  @Output() createConsolidationEntity = new EventEmitter<any>();
  @Output() isDropEvent = new EventEmitter<any>();
  @Output() itemsUpdated = new EventEmitter<any>();

  @Input() previewMode: boolean = false;


  private isGridInitialized = false;
  private componentRefsMap = new Map<string, ComponentRef<FieldBuilderComponent>>();
  oldItems: Array<any>;


  @ViewChild('grid', { static: true }) gridRef!: ElementRef;
  @ViewChild('gridPreview', { static: true }) gridRefPreview!: ElementRef;

  @ViewChild('draggableListRef', { static: false }) draggableListRef!: ElementRef;

  grid!: GridStack;
  gridPrview!: GridStack;
  compact:any;

  constructor(private componentFactoryResolver: ComponentFactoryResolver,
    private viewContainerRef: ViewContainerRef,
    private appRef: ApplicationRef,  // <-- Add this
  ) { }

  ngOnInit(): void {
    if (!this.items) {
      console.warn('Items is undefined, initializing with empty array');
      this.items = [];
    }
   let conf= localStorage.getItem('formConfCompactUpAndLeft') ;
     if (conf === 'false') {
    this.compact = 'list'; 
    } else {
    this.compact = 'compact'; 
    }

  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['items'] && !changes['items'].firstChange && this.isGridInitialized) {
      this.oldItems = this.items
      this.updateGridStack();
    }
    if (changes['columnsGrid'] && this.grid) {
      this.grid.column(this.columnsGrid);
      this.updateGridStack();
    }
  }

  ngAfterViewInit(): void {
    this.initGridStack();
    this.isGridInitialized = true;
    this.columnsGrid = this.items[0] ? JSON.parse(this.items[0]['colGrid']) :  this.columnsGrid;
  }

  initGridStack() {
    const gridOptions: NgGridStackOptions = {
      column: this.columnsGrid ? this.columnsGrid : 4,
      cellHeight: this.displayMode ? 80 : 233,
      float: false, // Toujours désactiver le float pour maintenir les positions exactes
      columnOpts: {
        breakpointForWindow: true,
        layout: 'list', // Toujours utiliser 'list' pour préserver les positions
      },
      draggable: {
        handle: '.grid-stack-drag-handle',
        appendTo: 'body'
      },
      resizable: {
        handles: 'e',
        autoHide: this.displayMode ? true : false,
      },
      disableResize: this.displayMode || this.previewMode,
      alwaysShowResizeHandle: this.displayMode ? true : false,
      acceptWidgets: this.previewMode ? false : '.draggableItem', // Pas d'acceptation en preview
      disableDrag: this.displayMode || this.previewMode,
      staticGrid: this.previewMode, // Grid complètement statique en preview
      animate: false, // Désactiver les animations pour éviter les réorganisations
      removeTimeout: 0, // Pas de délai pour la suppression
    };

    this.grid = GridStack.init(gridOptions, this.gridRef.nativeElement);

    // Ne pas écouter les changements en mode preview
    if (!this.previewMode) {
      this.grid.on('change', (event, items) => {
        console.log('Grid change event:', items);
        // Ne pas compacter automatiquement
        this.itemsUpdated.emit(items);
      });

      this.grid.on('removed', (event, items) => {
        items.forEach(item => {
          const id = item.id;
          this.handleDeleteItem(id);
        });
      });
    }
    
    this.updateGridStack();
  }


  updateGridStack() {
    console.log('UpdateGridStack called with items:', this.items);
    console.log('Preview mode:', this.previewMode);

    if (!this.items || this.items.length === 0) {
      const defaultWidget = this.createPlaceholderWidget();
      this.grid.load([defaultWidget]);
      const gridItemElement = this.gridRef.nativeElement.querySelector('[gs-id="default-placeholder"]');
      if (gridItemElement) {
        const container = gridItemElement.querySelector('.grid-stack-item-content') || gridItemElement;
        container.innerHTML = `
          <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background-color: #f0f0f0; color: #666; font-style: italic;">
            No items available
          </div>
        `;
      }
    } else {
      // Assurer que chaque item a des positions valides
      const widgets: GridStackWidget[] = this.items.map((item, index) => {
        const widget = {
          w: item.w !== undefined && item.w > 0 ? item.w : 2,
          h: item.h !== undefined && item.h > 0 ? item.h : 1,
          x: item.x !== undefined && item.x >= 0 ? item.x : 0,
          y: item.y !== undefined && item.y >= 0 ? item.y : 0,
          id: item.id || item.fieldColumnConfig.fieldId,
          fieldColumnConfig: item.fieldColumnConfig,
          noMove: this.previewMode || this.displayMode, // Empêcher le mouvement en preview
          noResize: this.previewMode || this.displayMode, // Empêcher le redimensionnement en preview
        };
        
        console.log(`Widget ${index}:`, widget);
        return widget;
      });

      console.log('Loading widgets with preserved positions:', widgets);
      
      // Charger les widgets sans compactage
      this.grid.load(widgets, false); // false = ne pas ajouter/supprimer, juste charger
      
      // IMPORTANT: Désactiver complètement le compactage
      this.grid.compact(false);
      
      // Forcer les positions exactes après le chargement
      setTimeout(() => {
        widgets.forEach(widget => {
          const node = this.grid.engine.nodes.find(n => n.id === widget.id);
          if (node) {
            // Forcer la position exacte
            this.grid.update(widget.id, {
              x: widget.x,
              y: widget.y,
              w: widget.w,
              h: widget.h
            });
          }
        });
        
        if (!this.previewMode && !this.displayMode) {
          this.grid?.engine?.nodes.forEach(node => {
            this.grid?.enableResize(true);
          });
        }
      }, 50);

      // Render les composants
      this.items.forEach(item => {
        const id = item.id || item.fieldColumnConfig.fieldId;
        setTimeout(() => {
          const gridItemElement = this.gridRef.nativeElement.querySelector(`[gs-id='${id}']`);
          if (gridItemElement) {
            this.renderFieldBuilderComponent(item, gridItemElement);
          }
        }, 100);
      });
    }
  }
  
  private createPlaceholderWidget(): GridStackItemModel {
    return {
      w: 1,
      h: 1,
      id: 'default-placeholder',
      fieldColumnConfig: {
        fieldId: 'placeholder',
        editable: false,
        columnDefinition: {
          id: 'placeholder',
          type: 'STRING',
          labels: [{ wording: 'Placeholder Field', lang: 'en' }],
          descriptions: [],
          historized: false,
          typeHisto: null,
          singleUnit: '',
          requestable: false,
          searchable: false,
          groupable: false,
          parameters: null,
          paramsDependencies: null,
          columnClass: '',
          columnSubClass: '',
          listValuesId: '',
          duplicable: false,
          html: false,
          dependencyIDs: [],
          allowedReferenceColumnIDs: [],
          forbidMultipleInstances: false,
          additionalInfoExternalCode: '',
          additionalInfoTable: '',
        },
        isSynthesisVisible: false,
        additionalInfo: null,
        mandatory: false,
        defaultValue: "",
        tab: null,
        coordinate: null
      },
    };
  }


  onDragStart(event: DragEvent, field: any) {
    event.dataTransfer?.setData('text/plain', JSON.stringify(field));
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    const fieldData = event.dataTransfer?.getData('text/plain');
    if (fieldData) {
      const field = JSON.parse(fieldData);
      const freePosition = this.findFreePosition(2, 1)
      this.isDropEvent.emit(field);
    }
  }


  renderFieldBuilderComponent(item: any, gridItemElement: HTMLElement) {
    const fieldId = item.fieldColumnConfig.fieldId;
    const existingRef = this.componentRefsMap.get(fieldId);
    if (existingRef) {
      existingRef.destroy();
      this.componentRefsMap.delete(fieldId);
    }

    let contentContainer = gridItemElement.querySelector('.field-builder-container');
    if (!contentContainer) {
      contentContainer = document.createElement('div');
      contentContainer.className = 'field-builder-container';
      const gridContent = gridItemElement.querySelector('.grid-stack-item-content') || gridItemElement;
      gridContent.appendChild(contentContainer);
    }

    const componentFactory = this.componentFactoryResolver.resolveComponentFactory(FieldBuilderComponent);
    const componentRef = this.viewContainerRef.createComponent(componentFactory);

    componentRef.setInput('field', item.fieldColumnConfig);
    componentRef.setInput('displayMode', this.displayMode);
    componentRef.setInput('form', this.form);
    componentRef.instance.valueChanges.subscribe((event) => {
      this.onValueChanges(event);
    });
    componentRef.instance.inputBlur.subscribe((event) => {
      this.onInputBlur(event);
    });
     componentRef.instance.inputFocus.subscribe((event) => {
      this.onInputFocus(event);
    });

    componentRef.instance.deleteItem.subscribe((fieldId) => {
      this.handleDeleteItem(fieldId);
    });

    this.componentRefsMap.set(fieldId, componentRef);

    contentContainer.innerHTML = '';
    contentContainer.appendChild(componentRef.location.nativeElement);
  }

  findFreePosition(width: number, height: number): { x: number; y: number } {
    const grid = this.grid;
    const maxColumns = grid.getColumn();
    const maxRows = grid.getRow();

    for (let y = 0; y < maxRows; y++) {
      for (let x = 0; x < maxColumns; x++) {
        if (grid.willItFit({ x, y, w: width, h: height })) {
          return { x, y };
        }
      }
    }

    return { x: 0, y: maxRows };
  }

  onValueChanges(event) {
    console.log(event)
    if (!this.displayMode) {
      const itemToUpdate = this.items.find(
        item => item.fieldColumnConfig.columnDefinition.id === event.key
      );

      if (itemToUpdate) {
        itemToUpdate.fieldColumnConfig.defaultValue = event.value.internalCode ? event.value.internalCode : event.value;
        if (event.type=="REFERENTIAL"){
              itemToUpdate.fieldColumnConfig.defaultValue =event.value.code;
        }
      }
       
    }
    this.valueChanges.emit(event);
  }


  handleDeleteItem(fieldId: any) {
    const fieldIdStr = typeof fieldId === 'string' ? fieldId : fieldId.fieldId;

    this.grid.engine.nodes = this.grid.engine.nodes.filter(node =>
      (node.id !== fieldIdStr));


    const el = this.grid.getGridItems().find(item =>
      item.getAttribute('gs-id') === fieldIdStr
    );
    if (!el) return;
    el.style.pointerEvents = 'none';
    setTimeout(() => {
      try {

        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }

        this.items = this.items.filter(item =>
          (item.id !== fieldIdStr) &&
          (item.fieldColumnConfig.fieldId !== fieldIdStr)
        );
       if (this.compact === 'compact' && !this.previewMode) {
        this.grid.compact(); 
          }

        this.onDeleteItem.emit(fieldIdStr);

      } catch (e) {
        console.error('Widget removal failed:', e);
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      }
    }, 50);
  }

  onInputBlur(eventData: InputEventData) {
      this.inputBlur.emit(eventData);
    }
onInputFocus(eventData: InputEventData) {
    this.inputFocus.emit(eventData);
  }
}