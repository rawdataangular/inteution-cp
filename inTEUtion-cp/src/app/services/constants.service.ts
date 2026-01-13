import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class ConstantsService {
    public readonly VERSION: string = 'V2DEMO-IML-1.0.38';


    //inTEUtion keys

public readonly CORPORATE_OFFICE_CODE: string = 'corporate_office_code'
public readonly CORPORATE_OFFICE_CURRENCY: string = 'corporate_office_currency'
public readonly OFFICE_CODE: string = 'NXSC';

  public readonly IS_AGENT:string='is_agent'
  public readonly DEFAULT_DATE_FORMAT: string = 'dd/MM/YYYY';
  public readonly DEFAULT_TIME_FORMAT: string = "00:00 AM"

  public readonly DEFAULT_UI_BLOCK_DELAY_START: number = 200
  public readonly DEFAULT_UI_BLOCK_DELAY_STOP: number = 200

  public readonly DEFAULT_ITEM_PER_PAGE: number = 10
  public readonly DEFAULT_MAX_MOIBILE_VIEW_WIDTH: number = 780
    public readonly AUTH_TOKEN: string = 'int_auth_token_key';
  public readonly PER_TOKEN: string = 'per_token';
  public readonly TOKEN_TIME: string = 'token_time';
  public readonly PER_SET: string = 'per_set'
  public readonly SELECTED_OFFICE: string = 'selected_office'
  public readonly OFFICES: string = 'office'
  public readonly REFRESH: string = 'refresh'
  public readonly IS_CORPORATE: string = 'is_corporate'
  public readonly YARD_ID: string = 'yard';
  public readonly SEARCH_CONTAINER: string = 'container'
  public readonly SEARCH_SCHEDULE: string = 'schedule'
  public readonly MOVE_CODES: string = 'move_codes';
  public readonly USER_NAME: string = 'user_name';
  public readonly USER_ID: string = 'user_id';
  public readonly CONTAINER_DETAILS: string = 'container_details';
  public readonly SCHEDULE_PARAMETER: string = 'schedule_length';
  public readonly TENANT_DETAILS: string = 'tenant_details';
  public readonly TENANT_LOGO: string = 'tenant_logo';
  public readonly USER_TYPE: string = 'user_type';
    public readonly ONLY_MAPPED_PORT_TO_OFFICE:string='only-mapped-port-to-office'
  public readonly PRIMARY_OFFICE_OF_PORT:string='primary-office-of-port'

}