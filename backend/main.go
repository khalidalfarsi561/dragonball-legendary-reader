package main

import (
	"io"
	"log"

	"github.com/pocketbase/pocketbase"
	"github.com/pocketbase/pocketbase/core"
	"github.com/pocketbase/pocketbase/tools/filesystem"
)

// XOR_KEY is the dynamic encryption key for image-level XOR obfuscation.
// Must match the frontend decryption key exactly.
const XOR_KEY byte = 0xAB

func main() {
	app := pocketbase.New()

	// Intercept record creation in the "pages" collection to encrypt uploaded images
	app.OnRecordCreateRequest("pages").BindFunc(func(e *core.RecordRequestEvent) error {
		// Retrieve unsaved files from the image_data field (PocketBase v0.23+ API)
		files := e.Record.GetUnsavedFiles("image_data")

		if len(files) == 0 {
			return e.Next()
		}

		// Process and encrypt each uploaded file
		for i, f := range files {
			// Open the file and read its bytes into memory
			reader, err := f.Reader.Open()
			if err != nil {
				return err
			}

			content, err := io.ReadAll(reader)
			reader.Close()
			if err != nil {
				return err
			}

			// Apply XOR encryption at the byte level
			// This transforms the manga image into visual noise unreadable by browsers
			encryptedContent := make([]byte, len(content))
			for j := 0; j < len(content); j++ {
				encryptedContent[j] = content[j] ^ XOR_KEY
			}

			// Create a new file object from the encrypted bytes
			encryptedFile, err := filesystem.NewFileFromBytes(encryptedContent, f.Name)
			if err != nil {
				return err
			}

			// Replace the original file with the encrypted one
			files[i] = encryptedFile
		}

		// Update the record with encrypted files and mark as encrypted
		e.Record.Set("image_data", files)
		e.Record.Set("encrypted", true)

		return e.Next()
	})

	// Start the PocketBase server
	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}
