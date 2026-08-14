/**
 * Native-side wrappers around expo-document-picker + expo-file-system +
 * expo-sharing. Keeps the UI code free of platform APIs.
 */

import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Ask the user to pick a JSON or CSV file and return its text. */
export async function pickFile({ csvAllowed = true } = {}) {
  const types = csvAllowed ? ['application/json', 'text/csv'] : ['application/json'];
  const result = await DocumentPicker.getDocumentAsync({
    type: types,
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled) return null;
  const asset = result.assets && result.assets[0];
  if (!asset) return null;
  const text = await FileSystem.readAsStringAsync(asset.uri, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  return { filename: asset.name || 'import.json', text };
}

/** Write text to a temp file, then open the share sheet so the user can save it. */
export async function shareText(filename, mimeType, text) {
  const uri = FileSystem.cacheDirectory + filename;
  await FileSystem.writeAsStringAsync(uri, text, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error('Sharing is not available on this device');
  }
  await Sharing.shareAsync(uri, {
    mimeType,
    dialogTitle: filename,
    UTI: mimeType === 'application/json' ? 'public.json' : 'public.comma-separated-values-text',
  });
}
