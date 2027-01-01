declare module '#app' {
  interface PageMeta {
    /** Shows the main navigation as icons only, for pages that need the width. */
    compactNav?: boolean
    /** Without the header and the navigation on a phone. */
    immersive?: boolean
  }
}

export {}
