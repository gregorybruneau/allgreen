/** English interface messages; `fr.ts` has the same keys. */
export default {
  app: { tagline: 'Plain-language tests for your site' },
  nav: {
    label: 'Main',
    plans: 'Plans',
    runs: 'Runs',
    project: 'Project',
    secrets: 'Secrets',
  },
  settings: { language: 'Language', theme: 'Theme' },
  common: {
    save: 'Save',
    loading: 'Loading…',
    loadFailed: 'This page could not be loaded',
  },
  errors: {
    forbidden:
      'This page lost its link to Allgreen, which was probably restarted. Open the address that the allgreen ui command printed in the terminal.',
    network:
      'Allgreen is not answering: it may have stopped. Start it again with allgreen ui, then open the address it prints.',
    notFound: 'This no longer exists: it may have been deleted or renamed. Reload the page.',
    exists: 'This folder already has an Allgreen project. Reload the page.',
    tooLarge: 'This is too large to save (over 1 MB).',
    request: 'Allgreen could not understand this request. Reload the page and try again.',
    runInProgress: 'A run is already in progress. Wait for it to finish, then try again.',
    missingSecrets: 'Some secrets have no value yet: {names}. Give them one on the Secrets page.',
    invalid: 'Some values are not valid.',
    internal: 'Allgreen hit an unexpected problem: {message}',
    field: 'This setting is not valid: {field}.',
  },
  conflict: {
    title: 'Changed elsewhere',
    text: 'This was changed on disk since you opened it. Reload to see the new version; your unsaved edits will be lost.',
    reload: 'Reload',
  },
  later: {
    plans: 'Your test plans will be listed here.',
    runs: 'Past runs will be listed here.',
  },
  project: {
    title: 'Project',
    intro: 'The site under test, and the browsers and devices every plan runs on.',
    name: 'Project name',
    baseUrl: 'Site address',
    baseUrlHelp: 'Every plan starts from this address, for example https://shop.example.com',
    browsers: 'Browsers',
    browsersHelp: 'Safari = WebKit: the engine Safari is built on.',
    devices: 'Devices',
    devicesHelp: 'Phones and tablets: emulation, not a real phone.',
    devicesPlaceholder: 'Choose devices',
    basicAuth: 'The site asks for a password before showing anything',
    basicAuthHelp: 'A browser sign-in window, often on test sites (Basic Auth).',
    username: 'User name',
    passwordSecret: 'Password',
    passwordSecretHelp: 'The secret holding the password. Give it a value on the Secrets page.',
    passwordSecretPlaceholder: 'Choose or type a secret name',
    loginPlan: 'Sign-in plan',
    loginPlanHelp: 'Runs before the other plans, so they start signed in.',
    none: 'None',
    saved: 'Project saved',
    notSaved: 'The project was not saved:',
    broken: 'The project file has problems to fix before it can be edited here:',
    unreadable:
      'The file is not written correctly (perhaps edited by hand): fix it or restore an earlier copy.',
    invalid: {
      name: 'Enter a name of 1 to 120 characters.',
      baseUrl:
        'Enter a full web address starting with http:// or https://, without a user name or password.',
      browsers: 'Choose at least one browser.',
      devices: 'Choose at least one known device.',
      username: 'Enter the user name.',
      passwordSecret:
        'Use capital letters, digits and underscores, starting with a letter (for example SITE_PASSWORD).',
      loginPlan: 'Choose an existing plan.',
    },
  },
  secrets: {
    title: 'Secrets',
    intro:
      'Passwords and other private values your plans use. They stay on this computer, in a file that is never shared, and are never shown again once saved.',
    empty: 'No secrets yet. A secret appears here as soon as a plan or the project uses one.',
    isSet: 'Value saved',
    unset: 'No value yet',
    newValue: 'New value for {name}',
    placeholder: 'New value',
    set: 'Set',
    clear: 'Clear',
    saved: '{name} saved',
    cleared: '{name} cleared',
  },
  init: {
    title: 'Create your project',
    intro:
      'This folder has no Allgreen project yet. Name it and give the address of the site to test: a first plan that checks the home page is added for you.',
    create: 'Create project',
    created: 'Project created',
  },
}
