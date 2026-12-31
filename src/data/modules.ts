export interface APIReference {
  target: string;
  path: string;
  flags: string[];
}

export type Platform = "macOS" | "iOS" | "tvOS";
export type ApplePlatform = Platform | "Mac Catalyst" | "watchOS" | "visionOS";

/** The groups of the home page, in their order there. */
export const categories = ["Application foundations", "User interfaces", "Networking", "Storage", "Testing"] as const;

/** The sections of the page that explains how modules fit together. */
export type RelatedSection = "dependency-injection" | "network-apis" | "calder-and-its-forks" | "storage";

export interface DocumentationModule {
  id: string;
  name: string;
  description: string;
  category: (typeof categories)[number];
  /** The section that compares this module with others, if it has one. */
  related?: RelatedSection;
  mode: "separate" | "merged";
  /** The platforms whose API is combined into one reference. Only macOS if left out. */
  platforms?: Platform[];
  /** Whether the module supports Linux, which a package manifest can't declare. */
  linux?: true;
  /** The Apple platforms the module works on, if its package manifest declares more. */
  applePlatforms?: ApplePlatform[];
  api: APIReference[];
}

export const modules: DocumentationModule[] = [
  { id: "cabinet-swift", name: "Cabinet", description: "Typed files and directories, throwing I/O, Codable storage, and optional ZIP archives.", category: "Storage", related: "storage", mode: "separate", linux: true, api: [
    { target: "Cabinet", path: "api/cabinet", flags: [] },
    { target: "CabinetZip", path: "api/cabinet-zip", flags: [] },
  ] },
  { id: "calder-swiftui", name: "Calder", description: "Focused Swift utilities and UI components for Apple applications.", category: "User interfaces", related: "calder-and-its-forks", mode: "separate", api: [
    { target: "CalderStdLib", path: "api/calder-stdlib", flags: ["--disable-indexing", "--experimental-skip-synthesized-symbols"] },
    { target: "CalderSwiftUI", path: "api/calder-swiftui", flags: ["--disable-indexing", "--experimental-skip-synthesized-symbols"] },
    { target: "CalderTheme", path: "api/calder-theme", flags: ["--disable-indexing", "--experimental-skip-synthesized-symbols"] },
    { target: "CalderUIKit", path: "api/calder-uikit", flags: ["--disable-indexing", "--experimental-skip-synthesized-symbols"] },
  ] },
  { id: "lockbox-swift", name: "Lockbox", description: "Typed Keychain access for passwords, credentials, and protected secrets.", category: "Storage", related: "storage", mode: "separate", api: [
    { target: "Lockbox", path: "documentation/lockbox", flags: [] },
  ] },
  { id: "mocksmith-swift", name: "Mocksmith", description: "Record calls, configure stubs, and verify interactions in Swift tests.", category: "Testing", mode: "separate", linux: true, api: [
    { target: "Mocksmith", path: "documentation/api/mocksmith", flags: ["--disable-indexing"] },
    { target: "MocksmithCombine", path: "documentation/api/mocksmithcombine", flags: ["--disable-indexing"] },
    { target: "MocksmithTesting", path: "documentation/api/mocksmithtesting", flags: ["--disable-indexing"] },
    { target: "MocksmithXCTest", path: "documentation/api/mocksmithxctest", flags: ["--disable-indexing"] },
  ] },
  { id: "pathways-swift", name: "Pathways", description: "Encode typed routes as URLs and decode them back into Swift values.", category: "Application foundations", mode: "separate", linux: true, api: [
    { target: "Pathways", path: "documentation/pathways", flags: ["--disable-indexing"] },
  ] },
  { id: "roundtrip-generator", name: "RoundTrip Generator", description: "Describe an API in Swift and generate clients, server scaffolding, and OpenAPI contracts.", category: "Networking", related: "network-apis", mode: "separate", linux: true, applePlatforms: ["macOS"], api: [
    { target: "GeneratorModels", path: "api/generatormodels", flags: ["--disable-indexing"] },
    { target: "GeneratorBuilder", path: "api/generatorbuilder", flags: ["--disable-indexing"] },
    { target: "SwiftApiGenerator", path: "api/swiftapigenerator", flags: ["--disable-indexing"] },
    { target: "SwiftVaporGenerator", path: "api/swiftvaporgenerator", flags: ["--disable-indexing"] },
    { target: "KotlinApiGenerator", path: "api/kotlinapigenerator", flags: ["--disable-indexing"] },
    { target: "KotlinAndroidApiGenerator", path: "api/kotlinandroidapigenerator", flags: ["--disable-indexing"] },
    { target: "KotlinSpringBootGenerator", path: "api/kotlinspringbootgenerator", flags: ["--disable-indexing"] },
    { target: "TypeScriptApiGenerator", path: "api/typescriptapigenerator", flags: ["--disable-indexing"] },
    { target: "TypeScriptBackendGenerator", path: "api/typescriptbackendgenerator", flags: ["--disable-indexing"] },
    { target: "OpenApiYamlGenerator", path: "api/openapiyamlgenerator", flags: ["--disable-indexing"] },
  ] },
  { id: "roundtrip-swift", name: "RoundTrip", description: "Build HTTP requests and compose REST clients.", category: "Networking", related: "network-apis", mode: "separate", linux: true, api: [
    { target: "RoundTrip", path: "api/roundtrip", flags: [] },
    { target: "RoundTripREST", path: "api/roundtrip-rest", flags: [] },
  ] },
  { id: "skein-swift", name: "Skein", description: "Compose dependency graphs with explicit lifetimes and isolation.", category: "Application foundations", related: "dependency-injection", mode: "separate", linux: true, api: [
    { target: "Skein", path: "api/skein", flags: [] },
    { target: "SkeinSwiftUI", path: "api/skein-swiftui", flags: [] },
  ] },
  { id: "skein-vapor", name: "SkeinVapor", description: "Integrate Skein with Vapor applications, request scopes, and asynchronous resource cleanup.", category: "Application foundations", related: "dependency-injection", mode: "separate", linux: true, applePlatforms: ["macOS"], api: [
    { target: "SkeinVapor", path: "api/skein-vapor", flags: [] },
  ] },
  { id: "swift-markdown-ui", name: "MarkdownUI", description: "Render and edit Markdown in SwiftUI with composable styling.", category: "User interfaces", related: "calder-and-its-forks", mode: "merged", api: [
    { target: "MarkdownUI", path: "documentation/markdownui", flags: ["--disable-indexing", "--warnings-as-errors"] },
    { target: "MarkdownUIEditor", path: "documentation/markdownuieditor", flags: ["--disable-indexing", "--warnings-as-errors"] },
  ] },
  { id: "swift-snapshot-testing", name: "SnapshotTesting", description: "Verify images, previews, text, and structured values with snapshots.", category: "Testing", related: "calder-and-its-forks", mode: "separate", linux: true, platforms: ["macOS", "iOS", "tvOS"], api: [
    { target: "SnapshotTesting", path: "api/snapshottesting", flags: [] },
    { target: "SnapshotPreviews", path: "api/snapshotpreviews", flags: [] },
    { target: "InlineSnapshotTesting", path: "api/inlinesnapshottesting", flags: [] },
    { target: "ModernCustomDump", path: "api/moderncustomdump", flags: [] },
    { target: "SnapshotTestingCustomDump", path: "api/snapshottestingcustomdump", flags: [] },
  ] },
  { id: "swift-stash", name: "SwiftStash", description: "Cache values in memory and on disk with explicit eviction policies.", category: "Storage", related: "storage", mode: "separate", linux: true, api: [
    { target: "SwiftStash", path: "api", flags: ["--disable-indexing"] },
    { target: "SwiftStashNetworkTime", path: "api/swiftstashnetworktime", flags: ["--disable-indexing"] },
  ] },
  { id: "taskloom-swift", name: "TaskLoom", description: "Compose asynchronous operations with cancellation, retries, and timeouts.", category: "Application foundations", mode: "separate", linux: true, api: [
    { target: "TaskLoom", path: "api/taskloom", flags: [] },
    { target: "TaskLoomTesting", path: "api/taskloom-testing", flags: [] },
  ] },
];

export function apiURL(module: DocumentationModule, api: APIReference): string {
  return module.mode === "merged"
    ? `/docs/${module.id}/${api.path}/`
    : `/docs/${module.id}/${api.path}/documentation/${api.target.toLowerCase()}/`;
}
