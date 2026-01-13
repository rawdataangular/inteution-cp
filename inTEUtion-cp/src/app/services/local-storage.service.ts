import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ConstantsService } from './constants.service';


@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  constructor(readonly constantsService: ConstantsService, readonly router: Router) { }

  private set(key: string, value: any) {
    localStorage.setItem(key, value);
  }

  private get(key: string): any {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      this.removeAuth()
      this.router.navigate(['/app-login'])
      return
    }


  }

  remove(key: string) {
    localStorage.removeItem(key);
  }

  setAuthToken(authData: any) {
    return new Promise<void>(async (resolve, reject) => {
      let stringifyAuthData = await JSON.stringify(authData)
      await this.set(this.constantsService.AUTH_TOKEN, stringifyAuthData)
      resolve()
    })

  }

  setTokenTime(time: number) {
    let stringify = JSON.stringify(time)
    this.set(this.constantsService.TOKEN_TIME, stringify)
  }
  getTokenTime() {
    let parsedJson = JSON.parse(this.get(this.constantsService.TOKEN_TIME));
    return parsedJson
  }

  setYard(yardId: number) {
    let stringifyYardId = JSON.stringify(yardId)
    this.set(this.constantsService.YARD_ID, stringifyYardId)

  }
  getyaRardId() {
    let parsedJson = JSON.parse(this.get(this.constantsService.YARD_ID));
    return parsedJson
  }
    setUserType(userType: string) {
    this.set(this.constantsService.USER_TYPE, JSON.stringify(userType))
  }

   getUserType() {
    return JSON.parse(this.get(this.constantsService.USER_TYPE))
  }

  setContainer(container: any) {
    let stringifyContainer = JSON.stringify(container)
    this.set(this.constantsService.SEARCH_CONTAINER, stringifyContainer)
  }

  getContainer() {
    let parsedContainer = JSON.parse(this.get(this.constantsService.SEARCH_CONTAINER));
    return parsedContainer
  }

  setScheduledata(data:any){
    let stringifyData = JSON.stringify(data)
    this.set(this.constantsService.SEARCH_SCHEDULE,stringifyData)
  }

  getScheduledata(){
    let parsedData = JSON.parse(this.get(this.constantsService.SEARCH_SCHEDULE));
    return parsedData
  }




  removeContainer(){
    this.remove(this.constantsService.SEARCH_CONTAINER)
  }

  getAllAuthData() {
    let parsedJson = JSON.parse(this.get(this.constantsService.AUTH_TOKEN));
    return parsedJson
  }

  getAuthToken() {
    return this.getAllAuthData()?.access_token
  }

  getAuthTokenTime() {
    return this.getAllAuthData()?.expires_in
  }



  isAuthTokenAvailable(): boolean {
    let isVAlid: boolean = false
    if (this.getAllAuthData() != null) {
      if (this.getAllAuthData().access_token != null && this.getAllAuthData().access_token != undefined && this.getAllAuthData().access_token != '') {
        isVAlid = true
      }
    }
    return isVAlid
  }

  getAuthRefreshToken() {
    return this.getAllAuthData()?.refresh_token
  }

  setPermisionSet(permisionSet: any) {
    this.set(this.constantsService.PER_SET, JSON.stringify(permisionSet))
  }
  getPermisionSet() {
    return JSON.parse(this.get(this.constantsService.PER_SET))
  }
  getModuleVicePermisionSet(module: string) {
    return new Promise((resolve, reject) => {
      let item = this.getPermisionSet().modules.find((element: any) => {
        return element.code === module
      })
      if (item) {
        resolve(item)
      } else {
        reject({ module: false })
      }
    })
  }

  setOfficeList(office: any) {
    this.set(this.constantsService.OFFICES, JSON.stringify(office))
  }
  getOfficeList() {
    return JSON.parse(this.get(this.constantsService.OFFICES))
    // return this.getAllAuthData().offices
  }

  setRefreshTokenCheck(value:any){
    this.set(this.constantsService.REFRESH, JSON.stringify(value))
  }
  getRefreshTokenCheck() {
    return JSON.parse(this.get(this.constantsService.REFRESH))
  }

  getPermissionList(officeID: number) {

    this.getOfficeList().forEach((officeListItem: any) => {
      if (officeListItem.id == officeID) {
        return officeListItem.permissions
      }
    })
  }
  removeAuth() {
    localStorage.clear()
  }


  getResorceAccess(data: any) {
    return new Promise((resolve, reject) => {
      this.getModuleVicePermisionSet(data.module).then((res: any) => {
        let resorce = res.resources.find((element: any) => {
          return element.code === data.resource
        })
        if (resorce) {
          resolve(resorce)
        } else {
          reject({ resorce: false })
        }
      }).catch((err) => {
        reject(err)
      })
    })
  }
  getOperationAccess(data: any) {
    return new Promise((resolve, reject) => {
      this.getResorceAccess({ module: data.module, resource: data.resource }).then((res: any) => {
        let operation = res.operations.find((elemet: any) => {
          return elemet.code === data.operation
        })
        if (operation) {
          resolve(operation)
        } else {
          reject({ operation: false })
        }
      }).catch((err) => {
        reject(err)
      })
    })
  }

  setUserId(id: string) {
    this.set(this.constantsService.USER_ID, id)
  }
  getUserId(): string {
    return this.get(this.constantsService.USER_ID)
  }
  setSchedule(schedule_length: string) {
    this.set(this.constantsService.SCHEDULE_PARAMETER,JSON.stringify(schedule_length))
    return
  }
  getSchedule(): string {
    return JSON.parse(this.get(this.constantsService.SCHEDULE_PARAMETER))
  }
  setUserName(name: string) {
    this.set(this.constantsService.USER_NAME, name)
  }
  getUserName(): string {
    return this.get(this.constantsService.USER_NAME)
  }

  setSelectedOffice(office: any) {
    this.set(this.constantsService.SELECTED_OFFICE, JSON.stringify(office))
    return
  }
  setMoveCode(movecode: any) {
    this.set(this.constantsService.MOVE_CODES, JSON.stringify(movecode))
    return
  }
  getMoveCodes() {
    return JSON.parse(this.get(this.constantsService.MOVE_CODES))
  }

  setContainerDetails(data: any) {
    this.set(this.constantsService.CONTAINER_DETAILS, JSON.stringify(data))
    return
  }
  getContainerDetails() {
    return JSON.parse(this.get(this.constantsService.CONTAINER_DETAILS))
  }

  corporateOffice(check: any) {
    this.set(this.constantsService.IS_CORPORATE, JSON.stringify(check))
    return
  }
  getCorporateOffice() {
    return JSON.parse(this.get(this.constantsService.IS_CORPORATE))
  }
  getSelectedOffice() {
    return JSON.parse(this.get(this.constantsService.SELECTED_OFFICE))
  }



  setTenantDetails(details: any) {
    this.set(this.constantsService.TENANT_DETAILS, JSON.stringify(details))
    return
  }
  getTenantDetails() {
    return JSON.parse(this.get(this.constantsService.TENANT_DETAILS))
  }

  setTenantLogo(logo: any) {
    this.set(this.constantsService.TENANT_LOGO, JSON.stringify(logo))
    return
  }
  getTenantLogo() {
    return JSON.parse(this.get(this.constantsService.TENANT_LOGO))
  }

  setCorporateOfficeCode(code: any) {
    this.set(this.constantsService.CORPORATE_OFFICE_CODE,JSON.stringify(code))
    return
  }

  getCorporateOfficeCode() {
    return JSON.parse(this.get(this.constantsService?.CORPORATE_OFFICE_CODE))
  }
  setCorporateOfficeCurrency(code: any) {
    this.set(this.constantsService.CORPORATE_OFFICE_CURRENCY,JSON.stringify(code))
    return
  }

  getCorporateOfficeCurrency() {
    return JSON.parse(this.get(this.constantsService.CORPORATE_OFFICE_CURRENCY))
  }

  getMultipleOperationAccess(data:any){
    return new Promise((resolve,reject)=>{
      let permsions:any={}
      this.getResorceAccess({
        module: data.module,
        resource: data.resource
      }).then((res: any) => {
        let permsions: any = {}
        if (data.operations.length) {
          data.operations.forEach(async (item: string) => {
            let result: any = await this.VerifiedResorceOperationAccess(res.operations, item)
            permsions[item] = result.status
          })
          resolve(permsions)
        } else {
          res.operations.forEach((item: any) => {
            permsions[item.code] = true
          })
          resolve(permsions)
        }
      }).catch((err) => {
        reject(err)
      })
    })


  }

  getMultiResorceAccess(data: any) {
    return new Promise((resolve, reject) => {
      this.getModuleVicePermisionSet(data.module).then(async (res: any) => {
        let permisions: any = {}
        if (data.resources) {
          await data.resources.forEach(async (item: string) => {
            let result: any = await this.VerifiedModuleResorceAccess(res.resources, item)
            permisions[item] = result.status
          })
          resolve(permisions)
        } else {
          res.resources.forEach((item: any) => {
            permisions[item.code] = true
          })
          resolve(permisions)
        }
      }).catch(() => {
        reject({ error: 'No module access' })
      })
    })
  }
  VerifiedResorceOperationAccess(operations: any, ops: any) {
    return new Promise((resolve, reject) => {
      let operation = operations.find((elemet: any) => {
        return elemet.code === ops
      })
      if (operation) {
        resolve({ status: true })
      } else {
        resolve({ status: false })
      }
    })
  }
  VerifiedModuleResorceAccess(resorces: any, feature: string) {
    return new Promise((resolve, reject) => {
      let resorce = resorces.find((element: any) => {
        return element.code === feature
      })
      if (resorce) {
        resolve({ status: true })
      } else {
        resolve({ status: false })
      }
    })
  }

  getAllOperations(moduleName: string, resourceName: string) {
    let permissionSet: any = localStorage.getItem(this.constantsService.PER_SET)
    permissionSet = JSON.parse(permissionSet)
    let moduleWisePermissionSet: any
    if (permissionSet) {
      moduleWisePermissionSet = permissionSet.modules.find((module: any) => {
        if (module.code == moduleName) {
          moduleWisePermissionSet = module
          return true
        } else {
          return false
        }
      })
    } else {
      return {}
    }
    let resourceSet: any = {}
    if (moduleWisePermissionSet) {
      moduleWisePermissionSet.resources.find((resource: any) => {
        if (resource.code == resourceName) {
          resourceSet = resource
          return true;
        } else {
          return false;
        }
      })
    } else {
      return {}
    }
    let operationSet: any = {};
    if (resourceSet.operations) {
      resourceSet.operations.forEach((op: any) => {
        operationSet[op.code] = true
      });
    } else {
      return {}
    }
    return operationSet ? operationSet : {}
  }

  getModuleWisePermissionSet(moduleName: string) {
    let permissionSet: any = localStorage.getItem(this.constantsService.PER_SET)
    permissionSet = JSON.parse(permissionSet)
    let moduleWisePermissionSet: any
    if (permissionSet) {
      moduleWisePermissionSet = permissionSet.modules.find((module: any) => {
        if (module.code == moduleName) {
          moduleWisePermissionSet = module
          return true
        } else {
          return false
        }
      })
    }
    return moduleWisePermissionSet ? moduleWisePermissionSet : {}
  }

  checkIfUserIsLoggedIn(): boolean {
    if (localStorage.getItem('int_auth_token_key')) {
      return true;
    } else {
      return false;
    }
  }

  saveIsAgent(office: any) {

    if (office && office.officeType) {

      if (office.officeType === 'OWN OFFICE') {
        this.set(this.constantsService.IS_AGENT, false);
      } else {
        this.set(this.constantsService.IS_AGENT, true);
      }

    } else {
      console.error("Invalid office object passed to saveIsAgent");
    }
  }

  getIsAgent(){
   return JSON.parse(this.get(this.constantsService.IS_AGENT))

  }
  setMappedPort(port:any,officeId?:number){
    if (officeId) this.set(this.constantsService.ONLY_MAPPED_PORT_TO_OFFICE+officeId,JSON.stringify(port) )
     else this.set(this.constantsService.ONLY_MAPPED_PORT_TO_OFFICE,JSON.stringify(port))
  }
  removeMappedPort(){
    localStorage.removeItem(this.constantsService.ONLY_MAPPED_PORT_TO_OFFICE)
  }
  getMappedPort(officeId?:number){
    if(officeId )
        {return  this.get(this.constantsService.ONLY_MAPPED_PORT_TO_OFFICE+officeId)}
      else {return this.get(this.constantsService.ONLY_MAPPED_PORT_TO_OFFICE)}
    }

  setPrimaryOfficeWithPort(office:any,portId:number){
     this.set(this.constantsService.PRIMARY_OFFICE_OF_PORT+portId,JSON.stringify(office) )
  }
  getPrimaryOfficeOfPort(portId:number){
      return  this.get(this.constantsService.PRIMARY_OFFICE_OF_PORT+portId)
  }
}
