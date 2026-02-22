import * as fflate from 'fflate';

export async function createZip(files: Record<string, Uint8Array>): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    fflate.zip(files, { level: 6 }, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
}

export async function parseZip(zipData: Uint8Array): Promise<Record<string, Uint8Array>> {
  return new Promise((resolve, reject) => {
    fflate.unzip(zipData, (err, unzipped) => {
      if (err) reject(err);
      else resolve(unzipped);
    });
  });
}
