import { CustomFieldsService } from './../../../shared-modules/form-config-module/services/custom-fields.service';
import { FormConfigurationService } from './../../services/form-configuration.service';
import { formConfiguration } from './../../../../environments/environment';
import { FormConfigurationFactory } from '@app/forms-configuration/factory/form-configuration-factory';
import { TranslateService } from '@ngx-translate/core';
import {
  AlertNotificationSubject,
  dialogTypes
} from "./../../../../ngrxStore/states/app.state";
import { TabsAddPopUpComponent } from "./../tabs-add-pop-up/tabs-add-pop-up.component";
import { MatDialog } from "@angular/material/dialog";
import { Value } from "./../../../shared-modules/model/be-types";
import { ParameterCodeService } from "./../../../shared-modules/services/list-of-value.service";
import { Output, EventEmitter, SimpleChanges, ElementRef, AfterViewInit, ViewChild, ViewContainerRef, ComponentFactoryResolver, QueryList, ViewChildren, ChangeDetectorRef, TemplateRef, ViewEncapsulation } from "@angular/core";
import { UntypedFormGroup } from "@angular/forms";
import { DisplayGrid, GridsterConfig, GridsterItem, GridType } from "angular-gridster2";
import { Component, OnInit, Input } from "@angular/core";
import { groupBy } from "lodash";
import { GridstackComponent, NgGridStackOptions } from 'gridstack/dist/angular';
import { SlmGridsterComponent } from '../slm-gridster/slm-gridster.component';
import { GridStackItemModel } from '@app/forms-configuration/models/form-configuration.model';
import { GridStack } from 'gridstack';
import { FieldBuilderComponent } from '@app/shared-modules/field-builder/field-builder.component';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { ColumnType } from '../../../../../../../src/app/shared-modules/model';
import { InputEventData } from '../../../../../../../src/app/shared-modules/form-render/models/form-template.model';

@Component({
  selector: "slm-draggable-form",
  templateUrl: "./form-draggable.component.html",
  styleUrls: ["./form-draggable.component.scss"]

})
export class FormDraggableComponent implements OnInit {
  // set default option for View mode
  @Input() items: Array<GridStackItemModel>;
  @Input() form: UntypedFormGroup;
  @Input() formConfigurationType: string;
  @Input() displayMode: boolean = false;
  @Input() addTabsAction: boolean = false;
  @Input() disableDefaultValues: boolean;
  @Input() defaultValues: any = [];
  @Input() columns: number = 4; // Input for number of columns
  @Input() previewMode: boolean = false;

  @Output() formReady = new EventEmitter();
  @Output() onDropItem = new EventEmitter();
  @Output() onDeleteItem = new EventEmitter();
  @Output() valueChanges= new EventEmitter();
  @Output() inputBlur = new EventEmitter();
  @Output() inputFocus = new EventEmitter();
  @Output() currentTab = new EventEmitter();
  @Input() finderCustomDisplayValueKey: string;
  @Output() createConsolidationEntity = new EventEmitter<any>();
  @Output() itemsToUpdate = new EventEmitter<any>();



  tabOptions: Value[];
  itemsByTab: { [key: string]: Array<any> } = {};
  oldItemsByTab: { [key: string]: Array<any> } = {};
  activeIndex: number = 0;
  dataReady: boolean;
  previewDialog: boolean = false;
  oldItems : Array<GridStackItemModel>;
  oldForm: UntypedFormGroup;
  grid: GridStack;
  selectedTab: string;
  availableTabOptions: any;
  availableTabs: MenuItem[] = [];

  @ViewChildren('grid') gridRefs!: QueryList<ElementRef>;
  @ViewChild('customTabButton', { static: true }) customTabButtonTemplate!: TemplateRef<any>;
  @ViewChild('tabview', { read: ElementRef }) tabViewElementRef!: ElementRef;
  @ViewChild('menu') menu!: Menu;


  constructor(
    private parameterCodeService: ParameterCodeService,
    private dialogService: MatDialog,
    private translate: TranslateService,
    private formConfigurationFactory: FormConfigurationFactory,
    private customFieldsService: CustomFieldsService,
    private componentFactoryResolver: ComponentFactoryResolver,
    private viewContainerRef: ViewContainerRef,
    private tabService: FormConfigurationService,
    private cdr: ChangeDetectorRef,
  ) {
    // GridstackComponent.addComponentToSelectorType([SlmGridsterComponent]) ;

  }

  ngOnInit() {
    this.getFormTypeParameterCode(this.formConfigurationType);
    this.initForm();
    
    // Charger les positions sauvegardées
    setTimeout(() => {
      this.loadPositionsFromStorage();
    }, 100);
   }
resetComponentState() {
    // Reset internal state
    this.itemsByTab = {};
    this.oldItemsByTab = {};
    this.activeIndex = 0;
    this.selectedTab = null;
    this.dataReady = false;

    // Reset the grid if it exists
    if (this.grid) {
      this.grid.destroy(false);
      this.grid = null;
    }
  }
  ngOnChanges(changes: SimpleChanges): void {
  if (changes['formConfigurationType'] && !changes['formConfigurationType'].firstChange) {
    console.log('Form type changed, reinitializing fields...');
    this.resetComponentState();
    this.getFormTypeParameterCode(this.formConfigurationType);
  }

  if (changes['items'] && !changes['items'].firstChange && changes['items'].previousValue && this.itemsByTab) {
    let newItem = changes['items'].currentValue.filter(x =>
      !changes['items'].previousValue.some(
        prevItem => prevItem.fieldColumnConfig.columnDefinition.id === x.fieldColumnConfig.columnDefinition.id
      )
    )[0];
    if (newItem) {
      // Ensure existing items retain their positions
      const tabItems = this.itemsByTab[newItem.fieldColumnConfig.tab.internalCode] || [];
      tabItems.forEach(item => {
        const matchingItem = this.items.find(i => i.fieldColumnConfig.fieldId === item.fieldColumnConfig.fieldId);
        if (matchingItem) {
          item.x = matchingItem.x || item.x || 0;
          item.y = matchingItem.y || item.y || 0;
          item.w = matchingItem.w || item.w || 2;
          item.h = matchingItem.h || item.h || 1;
        }
      });

      // Add the new item with a calculated position
      const lastItem = tabItems[tabItems.length - 1];
      let newX = 0;
      let newY = 0;
      if (lastItem) {
        newX = lastItem.x || 0;
        newY = (lastItem.y || 0) + (lastItem.h || 1); // Place below the last item
        if (newY >= 10) { // Adjust based on your grid's row limit
          newX += lastItem.w || 2;
          newY = 0;
        }
      }
      newItem.x = newX;
      newItem.y = newY;
      newItem.w = newItem.w || 2;
      newItem.h = newItem.h || 1;

      this.itemsByTab = {
        ...this.itemsByTab,
        [newItem.fieldColumnConfig.tab.internalCode]: [
          ...(this.itemsByTab[newItem.fieldColumnConfig.tab.internalCode] || []),
          newItem,
        ],
      };

      // Save the updated itemsByTab to localStorage
    }
  }
    if (changes['items'] && changes['items'].firstChange && changes['items'].currentValue && changes['items'].currentValue[0]?.gridCols) {
      if (!changes['previewMode']) {
        this.columns = changes['items'].currentValue[0].gridCols;
      }
    }

}



  // Nouvelle méthode pour sauvegarder les modifications dans oldItemsByTab

  onTabChange(event: any) {
    window.dispatchEvent(new Event('resize'));
    const tabs = this.sortTabs(this.itemsByTab);
    this.activeIndex = event.index; // Mettre à jour l'index actif
    this.selectedTab = tabs[this.activeIndex];
    this.currentTab.emit(this.selectedTab);
    this.tabService.setCurrentTab(this.selectedTab);
    
    // En mode preview, forcer la préservation des positions
    if (this.previewMode) {
      this.ensurePositionsArePreserved();
    }
  }

  private ensurePositionsArePreserved() {
    console.log('Ensuring positions are preserved for preview mode');
    
    // Synchroniser les positions entre items et itemsByTab
    Object.keys(this.itemsByTab).forEach(tabKey => {
      this.itemsByTab[tabKey].forEach(tabItem => {
        const mainItem = this.items?.find(i => i.fieldColumnConfig?.fieldId === tabItem.fieldColumnConfig?.fieldId);
        if (mainItem) {
          // Copier les positions du main item vers le tab item
          tabItem.x = mainItem.x !== undefined ? mainItem.x : tabItem.x;
          tabItem.y = mainItem.y !== undefined ? mainItem.y : tabItem.y;
          tabItem.w = mainItem.w !== undefined ? mainItem.w : tabItem.w;
          tabItem.h = mainItem.h !== undefined ? mainItem.h : tabItem.h;
        }
      });
    });
    
    console.log('Positions synchronized:', this.itemsByTab);
  }

  showPreviewDialog() {
    this.previewDialog = true;
  }


  initForm() {
    if (this.displayMode) {
      this.items.forEach(item => {
        //TODO check this logic, (same logic as old formconfig implementation)
        if (item && item.fieldColumnConfig && item.fieldColumnConfig.columnDefinition) {
          const columnDefinition = item.fieldColumnConfig.columnDefinition;
          if (
            columnDefinition.type === "DOCUMENT" &&
            columnDefinition.id !== "HCN_DOC" &&
            item.fieldColumnConfig.tab.externalCode === "EXTRA"
          ) {
            this.items.splice(this.items.findIndex( i => i.fieldColumnConfig.columnDefinition.id == item.fieldColumnConfig.columnDefinition.id), 1);
          }
          // ORDER : add currency to quantity field
          if (columnDefinition.forbidMultipleInstances && columnDefinition.id == 'quantityFormItem') {
            this.form = this.formConfigurationFactory.addItemToFormGroup("quantityCurrencyFormItem", null, this.form, []);
          }
          let element = this.customFieldsService.check_field(
            item.fieldColumnConfig
          );
          element = this.customFieldsService.check_switchers(
            item.fieldColumnConfig
          );
          this.form = this.formConfigurationFactory.addItemToFormGroup(
            element.columnDefinition.id,
            element.columnDefinition.type === ColumnType.BOOLEAN ||
              element.columnDefinition.type == "radio"
              ? false
              : this.disableDefaultValues ? "" : element.defaultValue,
            this.form,
            this.formConfigurationFactory.buildValidators(element)
          );
        }
      });
      this.form = this.customFieldsService.addNumPortfolioValidator(this.form);
      this.form = this.customFieldsService.addBenchMarkValidator(this.form);
    }
    this.formReady.emit(this.form);
  }

  getFormTypeParameterCode(formConfigurationType: string) {
    this.parameterCodeService.getParameterCodeValues("FOT").subscribe(types => {
      const typeInternalCode = types.find(t => t.externalCode == formConfigurationType)?.internalCode;
      if (!typeInternalCode) {
        console.warn(`No internal code found for form type: ${formConfigurationType}`);
        return;
      }

      this.parameterCodeService
        .getParameterCodeValues("FTB".concat(typeInternalCode))
        .subscribe(tabss => {
          this.tabOptions = tabss;
          if (this.displayMode) {
            if (Object.keys(this.groupItemsByTabs()).length > 1) {
              this.itemsByTab = this.groupItemsByTabs();
              this.oldItemsByTab = this.itemsByTab;
            }
          } else {
            if (this.tabOptions.length > 0) {
              this.itemsByTab[this.tabOptions[0].internalCode] = [];
              this.selectedTab = this.tabOptions[0].internalCode;
              this.tabService.setCurrentTab(this.selectedTab);

              if (this.items.length > 0) {
                this.itemsByTab = this.groupItemsByTabs();
                let storedItemsByTab = JSON.parse(localStorage.getItem('oldItemsByTab') || '{}');
                if (storedItemsByTab[this.tabOptions[0].internalCode] && storedItemsByTab[this.tabOptions[0].internalCode].length > 0) {
                  this.oldItemsByTab = storedItemsByTab;
                } else {
                  this.oldItemsByTab = this.itemsByTab;
                }
              }
            }
          }
          this.dataReady = true;

          // Initialize selectedTab and activeIndex
          const tabs = this.sortTabs(this.oldItemsByTab);
          if (tabs.length > 0) {
            this.activeIndex = 0;
            this.selectedTab = tabs[0];
            this.tabService.setCurrentTab(this.selectedTab);
          }
        });
    });

  }

  groupItemsByTabs() {
    return this.cleanGroup(groupBy(this.items, item => item.fieldColumnConfig.tab ? item.fieldColumnConfig.tab.internalCode : null));
  }

  cleanGroup(groupObject) {
    delete groupObject["null"];
    Object.keys(groupObject).forEach(key => {
      let exist = this.tabOptions.find(tab => tab.internalCode == key);
      if (!exist) delete groupObject[key];
    })
    return groupObject;
  }

  sortTabs(itemByTabs) {
    const tabInternalCodes = this.tabOptions.map(e => e.internalCode);
    const sortedKeys = Object.keys(itemByTabs)
      .sort((a, b) => tabInternalCodes.indexOf(String(a)) - tabInternalCodes.indexOf(String(b)));

    return sortedKeys;
  }

  getTabLabel(internalCode: string) {
    if(!this.currentTab){
      this.tabService.setCurrentTab(this.tabOptions.find(t => t.internalCode == internalCode).internalCode);
    }
    return this.tabOptions.find(t => t.internalCode == internalCode).label;
  }

  onDeleteItemAction(event, tabInternalCode) {
    if (this.itemsByTab) {
      this.itemsByTab[tabInternalCode].splice(this.itemsByTab[tabInternalCode].findIndex(i => i.fieldColumnConfig.fieldId == event), 1);
    }
    this.onDeleteItem.emit(event);
  }

  onAddTabAction(event?: MouseEvent) {
  // Filtrer les tabs disponibles
  this.availableTabOptions = this.itemsByTab
    ? this.tabOptions.filter(tab => !Object.keys(this.itemsByTab).includes(tab.internalCode))
    : this.tabOptions;

  if (this.availableTabOptions.length > 0) {
    // Construire les items du menu
    this.availableTabs = this.availableTabOptions.map((option) => ({
      label: option.label,

      command: () => {
        this.itemsByTab = {
          ...this.itemsByTab,
          [option.internalCode]: [],
        };
        this.selectedTab = option.internalCode;
        this.tabService.setCurrentTab(this.selectedTab);

        const tabs = this.sortTabs(this.itemsByTab);
        this.activeIndex = tabs.indexOf(option.internalCode);

        this.currentTab.emit(this.selectedTab);

        this.cdr.detectChanges();

        this.menu.hide();
      },
    }));

   if (event) {
      this.menu.toggle(event);
    }
  }


}


  onCloseTabAction(event) {
    /* AlertNotificationSubject.next({
      dialogType: dialogTypes.WARNING,
      message: this.translate.instant(
        "viewActions.securitylist.wantToDeleteElement"
      ),
      okBtn: true,
      cancelBtn: true,
      okBtnAction: (): void => { */
        let itemsToDelete = this.itemsByTab[this.sortTabs(this.itemsByTab)[event.index]];
        itemsToDelete.forEach(item => {
          this.items.splice(this.items.findIndex(i => i.fieldColumnConfig), 1)
        })
        delete this.itemsByTab[this.sortTabs(this.itemsByTab)[event.index]];

   /*  }); */
  }

  isEmpty(obj) {
    return Object.keys(obj).length === 0;
  }

  onValueChanges(event) {
    this.valueChanges.emit(event);
  }

  onInputBlur(eventData: InputEventData) {
    this.inputBlur.emit(eventData);
  }

  onInputFocus(eventData: InputEventData) {
    this.inputFocus.emit(eventData);
  }

  consolidationEntity(event) {
    this.createConsolidationEntity.emit(event);
  }

  onItemsUpdated(items: GridStackItemModel[]) {
    console.log('onItemsUpdated called with:', items);
    
    if (items) {
      items.forEach(updatedItem => {
        console.log(`Updating item ${updatedItem.id} with positions:`, {
          x: updatedItem.x,
          y: updatedItem.y,
          w: updatedItem.w,
          h: updatedItem.h
        });
        
        // Mettre à jour dans la liste principale
        const itemToUpdate = this.items.find(i => i.fieldColumnConfig.fieldId === updatedItem.id);
        if (itemToUpdate) {
          itemToUpdate.x = updatedItem.x;
          itemToUpdate.y = updatedItem.y;
          itemToUpdate.w = updatedItem.w;
          itemToUpdate.h = updatedItem.h;
          console.log('Updated main item:', itemToUpdate);
        }
        
        // Mettre à jour dans itemsByTab pour préserver les positions
        Object.keys(this.itemsByTab).forEach(tabKey => {
          const tabItem = this.itemsByTab[tabKey].find(i => i.fieldColumnConfig.fieldId === updatedItem.id);
          if (tabItem) {
            tabItem.x = updatedItem.x;
            tabItem.y = updatedItem.y;
            tabItem.w = updatedItem.w;
            tabItem.h = updatedItem.h;
            console.log(`Updated tab item in ${tabKey}:`, tabItem);
          }
        });
      });
      
      // Sauvegarder les positions dans le localStorage pour persistance
      this.savePositionsToStorage();
      this.itemsToUpdate.emit(this.items);
    }
  }

  private savePositionsToStorage() {
    try {
      const positionsData = {
        items: this.items.map(item => ({
          fieldId: item.fieldColumnConfig.fieldId,
          x: item.x,
          y: item.y,
          w: item.w,
          h: item.h
        })),
        itemsByTab: this.itemsByTab,
        timestamp: Date.now()
      };
      localStorage.setItem('gridPositions', JSON.stringify(positionsData));
      console.log('Positions saved to storage:', positionsData);
    } catch (error) {
      console.error('Error saving positions to storage:', error);
    }
  }

  private loadPositionsFromStorage() {
    try {
      const savedData = localStorage.getItem('gridPositions');
      if (savedData) {
        const positionsData = JSON.parse(savedData);
        console.log('Loading positions from storage:', positionsData);
        
        // Appliquer les positions sauvegardées
        if (positionsData.items && this.items) {
          positionsData.items.forEach(savedItem => {
            const item = this.items.find(i => i.fieldColumnConfig.fieldId === savedItem.fieldId);
            if (item) {
              item.x = savedItem.x;
              item.y = savedItem.y;
              item.w = savedItem.w;
              item.h = savedItem.h;
            }
          });
        }
        
        return true;
      }
    } catch (error) {
      console.error('Error loading positions from storage:', error);
    }
    return false;
  }

  getPreservedPositionItems(tabInternalCode: string): any[] {
    const tabItems = this.itemsByTab[tabInternalCode] || [];
    
    console.log(`Getting preserved positions for tab ${tabInternalCode}:`, tabItems);
    
    // Créer une copie des items avec positions préservées
    const preservedItems = tabItems.map((item, index) => {
      // Chercher les positions dans l'item principal si elles ne sont pas dans l'item du tab
      const mainItem = this.items?.find(i => i.fieldColumnConfig?.fieldId === item.fieldColumnConfig?.fieldId);
      
      const preservedItem = {
        ...item,
        // Priorité: item du tab, puis item principal, puis valeurs par défaut
        x: item.x !== undefined ? item.x : (mainItem?.x !== undefined ? mainItem.x : 0),
        y: item.y !== undefined ? item.y : (mainItem?.y !== undefined ? mainItem.y : 0),
        w: item.w !== undefined ? item.w : (mainItem?.w !== undefined ? mainItem.w : 2),
        h: item.h !== undefined ? item.h : (mainItem?.h !== undefined ? mainItem.h : 1),
        id: item.id || item.fieldColumnConfig?.fieldId || `item-${index}`
      };
      
      console.log(`Item ${index} preserved:`, {
        fieldId: preservedItem.fieldColumnConfig?.fieldId,
        x: preservedItem.x,
        y: preservedItem.y,
        w: preservedItem.w,
        h: preservedItem.h
      });
      
      return preservedItem;
    });
    
    console.log('Final preserved items:', preservedItems);
    return preservedItems;
  }
   toggleMenu(event: MouseEvent) {
  this.onAddTabAction(event);
}


}