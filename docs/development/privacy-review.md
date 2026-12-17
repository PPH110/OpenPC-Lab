# Documentation privacy review

[Documentation](<../README.md>) · [Architecture](<architecture.md>)

## Scope

The local documentation cleanup reviewed the project README, the eighteen Markdown documents then present under `docs`, and 47 curated screenshots after the final-review additions and duplicate removal. Image metadata and application help references were also checked. A separate text scan covered the README, documentation, first-party source and test scripts, entry page, and root license for common private-path, email, token, and private-key patterns.

The repeatable documentation test covers current Markdown, internal links, selected private-path and credential patterns, PNG metadata, help resources, and runtime/license presence. It has narrower privacy coverage than the one-time source-text and visual review. A publication review should include newly added source, configuration, exports, and Git history separately.

## Findings and treatment

| Finding | Treatment |
| --- | --- |
| Seven earlier image references pointed into a personal Windows user directory. A later README edit introduced eleven local image URLs. | Replaced local URLs with repository-relative paths and merged two identical save-dialog images into one reference. |
| Old images and one version document had been deleted | Updated references to current documents and the supplied screenshots. Deleted material was not restored from Git history. |
| Development instructions referred to an author's drive choice | Rephrased them as portable project-relative instructions. |
| Screenshots used random file names | Grouped the original 43 images by topic. Five new captures replaced matching scenes and four added distinct views. The nine retained captures match their source files byte for byte. |
| PNG metadata could contain personal information | Checked all 47 curated files. Their chunks contain image data, color-space and resolution details. No text or EXIF metadata chunks were found. |
| One supplied screenshot uses Chinese text | Preserved it as a clearly labeled language reference, outside the English README illustrations. |
| Benchmark reports contain CPU, GPU, OS, and software versions | Retained the configuration needed to interpret historical measurements. No host name, drive label, serial number, or personal directory is included in the consolidated reports. |

The reviewed documentation contained no identified personal legal name, email address, machine name, password, private key, or access token. This is a pattern-based and visual review of the stated scope, rather than a guarantee about every possible identifier.

## Attribution retained

The repository's public owner link and the copyright holder in the root MIT license are intentional project attribution. Third-party copyright and permission notices are retained when cleaning personal details.

## Boundaries

This cleanup changes the local working tree only. It does not rewrite commits, remove remote copies, change account credentials, or revoke a token. Deleted content can remain in Git history or other copies. Any previously disclosed credential should be revoked through its issuing service.

The application saves progress and preferences locally and has no required cloud-sync service. Exported saves and screenshots can contain user-entered observations, so review those separately before sharing them. Private browser profiles and unrelated personal folders were outside this review.
