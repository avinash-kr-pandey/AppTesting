// polyfills.ts

// Fix for setImmediate error in React Native
if (typeof setImmediate === 'undefined') {
  (global as any).setImmediate = setTimeout;
}

// Fix for clearImmediate error
if (typeof clearImmediate === 'undefined') {
  (global as any).clearImmediate = clearTimeout;
}

// Ensure global object exists with proper typing
if (typeof global === 'undefined') {
  (window as any).global = window;
}

// Fix for process.nextTick if needed
if (typeof process === 'undefined') {
  (global as any).process = {
    nextTick: (callback: () => void) => {
      setTimeout(callback, 0);
    },
    env: {}
  };
}

// For fetch API timeout (optional)
if (!(global as any).fetch) {
  console.warn('Fetch API not available');
}

// For console polyfills (optional)
if (!console.debug) {
  console.debug = console.log;
}

console.log('Polyfills loaded successfully');

// Export nothing since this is a polyfill file
export { };

