# Freelancer Bid Rank Finder

A Chrome extension that automatically numbers bids on Freelancer proposal pages and highlights your bid position.

## Features

- 🔢 **Automatic Numbering**: Numbers all bids sequentially from 1 to N
- ⭐ **Highlight Your Bid**: Boldly highlights your bid position with a green border and animation
- 📊 **Ranking Summary**: Shows a summary box with your rank and total number of proposals
- 🎯 **Auto-Detection**: Automatically activates on Freelancer proposal pages with `bidCreated=true` parameter
- 🎨 **Visual Enhancement**: Adds professional styling with numbers, borders, and animations

## How It Works

The extension detects when you're on a Freelancer proposal page (URL contains `/proposals` and `bidCreated=true`) and:

1. Extracts your rank information from the page text ("You are ranked X out of Y proposals")
2. Numbers all proposal cards sequentially
3. Highlights your bid position with a distinctive green border and "YOUR BID IS HERE" label
4. Adds a summary box showing your rank and total proposals

## Installation

### Method 1: Load as Unpacked Extension (Recommended for Development)

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked"
4. Select the folder containing this extension
5. The extension should now appear in your extensions list

### Method 2: Pack Extension (For Distribution)

1. Open Chrome and go to `chrome://extensions/`
2. Click "Pack extension"
3. Select the extension folder
4. This will create a `.crx` file that can be distributed

## Usage

1. Navigate to any Freelancer project page
2. Go to the proposals tab
3. The extension will automatically activate when you see the "bidCreated=true" parameter in the URL
4. Your bids will be numbered and highlighted automatically

## Files Structure

```
freelancer-bid-rank-finder/
├── manifest.json          # Extension configuration
├── content.js            # Main script that modifies the page
├── background.js         # Background service worker
├── popup.html           # Extension popup interface
├── popup.js            # Popup functionality
└── README.md           # This file
```

## Technical Details

- **Manifest Version**: 3 (latest Chrome extension format)
- **Permissions**: Only requires `activeTab` permission
- **Target**: Freelancer.com proposal pages with specific URL patterns
- **Compatibility**: Chrome/Chromium-based browsers

## How It Detects Your Bid

The extension looks for the text pattern "You are ranked X out of Y proposals" on the page to determine:

- Your current rank position
- Total number of proposals
- Which bid card to highlight

## Styling Features

- **Rank Numbers**: Blue circular badges with white text
- **Your Bid Highlight**: Green border with glow effect and pulsing animation
- **Summary Box**: Blue-themed information box with ranking details
- **Responsive**: Works on different screen sizes

## Troubleshooting

If the extension isn't working:

1. Make sure you're on a Freelancer proposal page with `bidCreated=true` in the URL
2. Check that the page has loaded completely (wait a few seconds)
3. Verify the extension is enabled in `chrome://extensions/`
4. Try refreshing the page

## Privacy

This extension:

- Only works on Freelancer.com
- Doesn't collect or transmit any personal data
- Only modifies the visual appearance of proposal pages
- Doesn't access your account information or bid details

## License

This project is open source and available under the MIT License.
