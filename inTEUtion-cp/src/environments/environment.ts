/**This file can be replaced during build by using the `fileReplacements` array.
`ng build` replaces `environment.ts` with `environment.prod.ts`.
The list of file replacements can be found in `angular.json`. */

const PREFIX_WWW = 'www'
const PREFIX_DEMO = 'demo'
const PREFIX_PROD = 'prod'
const PREFIX_QA = 'qa1'
const PREFIX_DEV1 = 'dev1'
const PREFIX_LIVE = 'live'

const DOMAIN_NAME = 'devinteution.in'

// Get the current URL
const currentURL = window.location.href;
// Create a new URL object
const url = new URL(currentURL);
// Get the PREFIX
const PREFIX = url.hostname.split('.')[0];

let prefix = PREFIX_QA
let domainName = DOMAIN_NAME

let access_control_origin = `https://${prefix}.${domainName}`
let base_url = `https://${prefix}.${domainName}/api/`
let server_image = `https://${prefix}.${domainName}/api/media`
let redirect_url = `${prefix}.${domainName}`

export const environment = {
  production: false,
  oauthClientId: 'JdmZdtjhefKibOmBKZHgSmp1c2hSZNNnGs8iIgmQ',
  oauthLoginUrl: base_url + 'authenticate/oauth/login/', //use name password
  oauthAuthorizeUrl: base_url + 'authenticate/o/authorize/', //authorize
  oauthTokenUrl: base_url + 'authenticate/oauth/token/', //token
  oauthCallbackUrl: base_url + 'authenticate/noexist/callback',
  accessControlOrigin: access_control_origin,
  login_URL: base_url + 'authenticate/oauth/login-internal-ui/',
  baseUrl: base_url,
  baseImageUrls: server_image,
  prefix: prefix,
  domainName: domainName,
  redirectUrl: redirect_url,
  // API Endpoints for backward compatibility
  apiEndpoints: {
    login: 'authenticate/oauth/login/',
    code: 'authenticate/o/authorize/',
    token: 'authenticate/oauth/token/',
    passwordReset: 'authenticate/oauth/password-reset/'
  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
