// Freelancer Bid Rank Finder - Content Script
(function () {
    'use strict';

    console.log('🚀 Freelancer Bid Rank Finder content script loaded!');

    // Check if this is a proposals page
    function shouldActivate() {
        // Run on any proposals page on freelancer.com
        return window.location.href.includes('freelancer.com') &&
            window.location.href.includes('/proposals');
    }

    // Extract rank information from the page
    function extractRankInfo() {
        console.log('🔍 Searching for rank information...');

        // Look for the BidRank class element specifically
        const bidRankElement = document.querySelector('p.BidRank');

        if (bidRankElement) {
            const text = bidRankElement.textContent || '';
            console.log('✅ Found BidRank element with text:', text);

            // The text might be split across multiple text nodes in Angular
            // So we need to get all text content and parse it
            let fullText = '';
            bidRankElement.childNodes.forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) {
                    fullText += node.textContent;
                }
            });

            console.log('📄 Full BidRank text:', fullText);

            // Match pattern like "You are ranked 9 out of 56 proposals."
            const rankMatch = fullText.match(/You are ranked\s+(\d+).*out of\s+(\d+)\s+proposals/);

            if (rankMatch) {
                const userRank = parseInt(rankMatch[1]);
                const totalProposals = parseInt(rankMatch[2]);
                console.log(`✅ Parsed rank: ${userRank} out of ${totalProposals}`);
                return {
                    userRank: userRank,
                    totalProposals: totalProposals
                };
            } else {
                console.log('❌ Could not parse rank numbers from text:', fullText);
            }
        } else {
            console.log('❌ No BidRank element found');
        }

        return null;
    }

    // Find all proposal cards
    function findProposalCards() {
        console.log('🔍 Searching for proposal cards...');

        // First find the "Other Proposals" header
        const otherProposalsHeader = Array.from(document.querySelectorAll('h3')).find(h3 =>
            h3.textContent.includes('Other Proposals')
        );

        if (!otherProposalsHeader) {
            console.log('❌ Could not find "Other Proposals" header');
            return [];
        }

        console.log('✅ Found "Other Proposals" header');

        // Find the parent container that holds both the header and the bid cards
        const parentContainer = otherProposalsHeader.closest('div') || otherProposalsHeader.parentElement;

        if (!parentContainer) {
            console.log('❌ Could not find parent container for "Other Proposals" section');
            return [];
        }

        console.log('✅ Found parent container');

        // Get all bid cards in the document
        const allBidCards = Array.from(document.querySelectorAll('app-bid-card'));
        console.log(`Found ${allBidCards.length} total app-bid-card elements`);

        // Filter to only include cards that appear AFTER the "Other Proposals" header
        const proposalCards = allBidCards.filter(card => {
            const position = otherProposalsHeader.compareDocumentPosition(card);
            return position === Node.DOCUMENT_POSITION_FOLLOWING;
        });

        console.log(`Found ${proposalCards.length} app-bid-card elements after "Other Proposals" header`);

        if (proposalCards.length === 0) {
            console.log('⚠️ No app-bid-card elements found, trying fallback selectors...');

            // Fallback: look for other possible proposal card selectors
            const alternativeSelectors = [
                'fl-card[data-level="primary"]',
                '[class*="bid-card"]',
                '[class*="proposal-card"]'
            ];

            for (const selector of alternativeSelectors) {
                const allCards = Array.from(document.querySelectorAll(selector));
                const filteredCards = allCards.filter(card => {
                    const position = otherProposalsHeader.compareDocumentPosition(card);
                    return position === Node.DOCUMENT_POSITION_FOLLOWING;
                });
                if (filteredCards.length > 0) {
                    console.log(`✅ Found ${filteredCards.length} proposal cards using selector: ${selector}`);
                    return filteredCards;
                }
            }

            console.log('❌ No proposal cards found with any selector');
        }

        console.log(`✅ Returning ${proposalCards.length} proposal cards`);
        return proposalCards;
    }

    // Add numbering and highlighting to proposals
    function addBidNumbers(userRank, totalProposals) {
        const proposalCards = findProposalCards();

        if (proposalCards.length === 0) {
            console.log('No proposal cards found');
            return;
        }

        console.log(`Found ${proposalCards.length} proposal cards, user rank: ${userRank}`);

        // Add CSS styles for numbering and highlighting (only if not already added)
        if (!document.getElementById('freelancer-bid-rank-styles')) {
            const style = document.createElement('style');
            style.id = 'freelancer-bid-rank-styles';
            style.textContent = `
                .bid-rank-number {
                    position: absolute;
                    top: 10px;
                    left: 10px;
                    background: #007bff;
                    color: white;
                    border-radius: 50%;
                    width: 30px;
                    height: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 14px;
                    z-index: 1000;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                }
                
                
                
                @keyframes pulse {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.02); }
                    100% { transform: scale(1); }
                }
                
                .bid-card-container {
                    position: relative;
                    margin-bottom: 10px;
                }
                
                .bid-rank-summary {
                    background: #e3f2fd;
                    border: 1px solid #2196f3;
                    border-radius: 8px;
                    padding: 15px;
                    margin: 10px 0;
                    text-align: center;
                    position: relative;
                    z-index: 999;
                }
            `;
            document.head.appendChild(style);
        }

        // Clear existing separators first
        document.querySelectorAll('.user-bid-separator').forEach(el => el.remove());

        // Number each proposal card in "Other Proposals" section
        proposalCards.forEach((card, index) => {
            const rankNumber = index + 1; // This is the position in "Other Proposals" (1, 2, 3, etc.)

            // Make the card container relative positioned
            const cardElement = card.querySelector('fl-card') || card;
            if (cardElement) {
                cardElement.style.position = 'relative';
                cardElement.classList.add('bid-card-container');

                // Remove existing rank numbers to prevent duplicates
                const existingNumber = cardElement.querySelector('.bid-rank-number');
                if (existingNumber) {
                    existingNumber.remove();
                }

                // Add the rank number (this shows position in "Other Proposals")
                const numberDiv = document.createElement('div');
                numberDiv.className = 'bid-rank-number';
                numberDiv.textContent = rankNumber;
                numberDiv.setAttribute('data-rank', rankNumber);
                cardElement.appendChild(numberDiv);

                const userPositionInOtherProposals = userRank - 1;

                if (rankNumber === userPositionInOtherProposals) {

                    const highlightLine = document.createElement('div');
                    highlightLine.className = 'user-bid-separator';
                    highlightLine.textContent = '👆 YOU ARE HERE 👆';

                    const cardParent = card.parentNode;
                    if (cardParent) {
                        cardParent.insertBefore(highlightLine, card);
                        console.log('✅ Successfully inserted highlight line');
                    } else {
                        console.log('❌ Could not find parent node for card');
                    }


                }
            }
        });

        // Add a summary at the top of the proposals section
        const otherProposalsHeader = Array.from(document.querySelectorAll('h3')).find(h3 =>
            h3.textContent.includes('Other Proposals')
        );

        if (otherProposalsHeader) {
            // Remove existing summary to prevent duplicates
            const existingSummary = document.querySelector('.bid-rank-summary');
            if (existingSummary) {
                existingSummary.remove();
            }

            const summaryDiv = document.createElement('div');
            summaryDiv.className = 'bid-rank-summary';
            summaryDiv.innerHTML = `
                <strong style="color: #1976d2;">📊 Bid Ranking Summary</strong><br>
                <span style="color: #424242;">
                    Your bid is ranked <strong style="color: #28a745;">#${userRank}</strong> out of <strong>${totalProposals}</strong> total proposals
                </span>
            `;
            otherProposalsHeader.parentNode.insertBefore(summaryDiv, otherProposalsHeader.nextSibling);
        }
    }

    // Continuously monitor and re-add numbers when they disappear
    function startPersistentMonitoring(userRank, totalProposals) {
        console.log('🔄 Starting persistent monitoring for bid numbers...');

        setInterval(() => {
            const proposalCards = findProposalCards();
            let needsReProcessing = false;

            // Check if any cards are missing their numbers or highlight separator
            proposalCards.forEach((card, index) => {
                const rankNumber = index + 1;
                const cardElement = card.querySelector('fl-card') || card;
                const existingNumber = cardElement?.querySelector('.bid-rank-number');
                const existingSeparator = cardElement?.parentNode.querySelector('.user-bid-separator');
                const existingHighlight = cardElement?.classList.contains('user-bid-highlight');

                // Check if number is missing
                if (cardElement && !existingNumber) {
                    console.log(`🔧 Re-adding missing number to card ${rankNumber}`);
                    needsReProcessing = true;
                }

                // Check if highlight separator is missing for user's rank
                const userPositionInOtherProposals = userRank - 1;
                if (rankNumber === userPositionInOtherProposals && (!existingSeparator || !existingHighlight)) {
                    console.log(`🔧 Re-adding missing highlight for user's rank ${userRank} at position ${rankNumber} in "Other Proposals"`);
                    needsReProcessing = true;
                }
            });

            // Re-process if anything is missing
            if (needsReProcessing) {
                console.log('🔄 Re-processing bid numbers and highlights...');
                addBidNumbers(userRank, totalProposals);
            }
        }, 2000); // Check every 2 seconds
    }

    // Wait for page to load and then process
    function processPage() {
        console.log('🔍 Checking if extension should activate...');
        console.log('Current URL:', window.location.href);

        if (!shouldActivate()) {
            console.log('❌ Extension not activated - not a proposals page');
            return;
        }

        console.log('✅ Freelancer Bid Rank Finder activated!');
        console.log('📄 Page URL:', window.location.href);

        // Wait for content to load dynamically (Angular/JS loaded content)
        waitForContent();
    }

    // Wait for dynamic content to load (Angular/JS)
    function waitForContent() {
        console.log('⏳ Waiting for dynamic content to load...');

        let attempts = 0;
        const maxAttempts = 30; // Try for 30 seconds
        const checkInterval = 1000; // Check every 1 second

        const checkContent = () => {
            attempts++;
            console.log(`🔄 Attempt ${attempts}/${maxAttempts} - Checking for content...`);

            // Check if we have paragraph elements and proposal cards
            const paragraphs = document.querySelectorAll('p');
            const proposalCards = findProposalCards();

            console.log(`📊 Found ${paragraphs.length} paragraphs, ${proposalCards.length} proposal cards`);

            // Look for rank information or proposal cards
            const rankInfo = extractRankInfo();
            const hasProposalCards = proposalCards.length > 0;

            if (rankInfo || hasProposalCards) {
                console.log('✅ Content loaded successfully!');
                hasProcessed = true; // Mark as processed to prevent duplicate processing

                if (rankInfo) {
                    console.log(`✅ Found rank info - User rank: ${rankInfo.userRank}, Total: ${rankInfo.totalProposals}`);
                    addBidNumbers(rankInfo.userRank, rankInfo.totalProposals);
                    startPersistentMonitoring(rankInfo.userRank, rankInfo.totalProposals);
                } else if (hasProposalCards) {
                    console.log(`📋 Found ${proposalCards.length} proposal cards - adding sequential numbering`);
                    addBidNumbers(1, proposalCards.length); // Default to rank 1 if we can't find the actual rank
                    startPersistentMonitoring(1, proposalCards.length);
                }

                return; // Success, stop checking
            }

            // If we haven't found content and haven't exceeded max attempts, try again
            if (attempts < maxAttempts) {
                setTimeout(checkContent, checkInterval);
            } else {
                console.log('❌ Timeout: Could not find proposal content after 30 seconds');
                console.log('Available text content on page:', document.body.textContent.substring(0, 500));
            }
        };

        // Start checking
        setTimeout(checkContent, 1000); // Initial delay of 1 second
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', processPage);
    } else {
        processPage();
    }

    // Also run when navigating within the page (for SPAs)
    let lastUrl = location.href;
    let hasProcessed = false;

    // Watch for URL changes and dynamic content additions
    new MutationObserver((mutations) => {
        // Check for URL changes
        const url = location.href;
        if (url !== lastUrl) {
            lastUrl = url;
            hasProcessed = false;
            console.log('🔄 URL changed, reprocessing page...');
            setTimeout(processPage, 1000);
            return;
        }

        // Check for significant content additions
        if (!hasProcessed && shouldActivate()) {
            const hasSignificantChanges = mutations.some(mutation => {
                return mutation.addedNodes.length > 0 &&
                    Array.from(mutation.addedNodes).some(node => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            const element = node;
                            // Check if it contains proposal-related content
                            return element.querySelector && (
                                element.querySelector('app-bid-card') ||
                                element.querySelector('p') ||
                                element.textContent?.includes('You are ranked') ||
                                element.textContent?.includes('proposals')
                            );
                        }
                        return false;
                    });
            });

            if (hasSignificantChanges) {
                console.log('🔄 Significant content changes detected, checking for proposals...');
                setTimeout(() => {
                    if (!hasProcessed) {
                        waitForContent();
                    }
                }, 500);
            }
        }
    }).observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true
    });

})();
