import { initFederation } from '@angular-architects/native-federation';

initFederation({
  //'easyorders': 'http://localhost:4201/remoteEntry.json'
  'easyorders': 'https://widget.drivoo.co/easyorders/remoteEntry.json?v=1',
  //'jumia': 'http://localhost:4202/remoteEntry.json',
  'jumia': 'https://widget.drivoo.co/jumia/remoteEntry.json?v=1',
  //'shopify': 'http://localhost:4203/remoteEntry.json'
  'shopify': 'https://widget.drivoo.co/shopify/remoteEntry.json?v=1',
  'woocommerce': 'https://widget.drivoo.co/woocommerce/remoteEntry.json?v=1',
  // API channel (widgets/api_channel). Uncomment the production line once dist/api_channel/browser is deployed to
  // widget.drivoo.co/api_channel/: a remote that cannot be fetched breaks loading the others.
  // 'api-channel': 'http://localhost:4205/remoteEntry.json',
  'api-channel': 'https://widget.drivoo.co/api_channel/remoteEntry.json?v=1',
}, {
  hostRemoteEntry: { url: "./remoteEntry.json" }
})
  .catch(err => console.error(err))
  .then(_ => import('./bootstrap'))
  .catch(err => console.error(err));
