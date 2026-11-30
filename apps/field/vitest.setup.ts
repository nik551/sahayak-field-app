// Test environment setup, loaded by vitest.config.ts.
import "fake-indexeddb/auto"; // an in-memory IndexedDB, since jsdom has none
import { Blob as NodeBlob, File as NodeFile } from "node:buffer";

// jsdom replaces Blob and File with its own versions, which fake-indexeddb cannot copy into the database (they
// come back as empty objects). Node's own Blob and File can be copied, and behave the same for our purposes.
// Real browsers store Blobs fine; this only fixes the fake.
globalThis.Blob = NodeBlob as unknown as typeof Blob;
globalThis.File = NodeFile as unknown as typeof File;
