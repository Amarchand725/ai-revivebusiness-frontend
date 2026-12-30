import { getDownloadErrorMessage } from './errorHandler';

const jsonBlob = (payload) => {
  const blob = Object.create(Blob.prototype);
  blob.text = async () => JSON.stringify(payload);
  return blob;
};

describe('getDownloadErrorMessage', () => {
  it('extracts an API message from a blob error response', async () => {
    const error = { data: jsonBlob({ message: 'You cannot download this file.' }) };

    await expect(getDownloadErrorMessage(error)).resolves.toBe(
      'You cannot download this file.',
    );
  });

  it('extracts a validation message from a blob error response', async () => {
    const error = {
      data: jsonBlob({ errors: { path: ['The file path is invalid.'] } }),
    };

    await expect(getDownloadErrorMessage(error)).resolves.toBe(
      'path: The file path is invalid.',
    );
  });

  it('uses the existing API error shape for non-blob responses', async () => {
    await expect(
      getDownloadErrorMessage({ data: { message: 'File not found.' } }),
    ).resolves.toBe('File not found.');
  });
});
