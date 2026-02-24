// Storage for multiple channels
let channelsData = [];

// Calculate ROI
function calculateROI() {
    const channelName = document.getElementById('channelName').value;
    const marketingSpend = parseFloat(document.getElementById('marketingSpend').value);
    const revenue = parseFloat(document.getElementById('revenue').value);
    const timeframe = parseFloat(document.getElementById('timeframe').value);

    // Validation
    if (!channelName.trim()) {
        alert('Please enter a campaign/channel name');
        return;
    }

    if (isNaN(marketingSpend) || marketingSpend < 0) {
        alert('Please enter a valid marketing spend');
        return;
    }

    if (isNaN(revenue) || revenue < 0) {
        alert('Please enter a valid revenue amount');
        return;
    }

    if (isNaN(timeframe) || timeframe < 1) {
        alert('Please enter a valid timeframe');
        return;
    }

    // Calculations
    const netProfit = revenue - marketingSpend;
    const roiPercent = (marketingSpend > 0) ? ((netProfit / marketingSpend) * 100).toFixed(2) : 0;
    const costPerDollar = (revenue > 0) ? (marketingSpend / revenue).toFixed(2) : 0;
    const monthlyProfit = (netProfit / timeframe).toFixed(2);

    // Display single channel results
    displayResults(roiPercent, netProfit, costPerDollar, monthlyProfit, revenue);

    // Add to multi-channel list
    addChannelToComparison(channelName, marketingSpend, revenue, roiPercent);

    // Show multi-channel section
    document.getElementById('multiChannelSection').style.display = 'block';
    updateComparison();
}

// Display calculation results
function displayResults(roiPercent, netProfit, costPerDollar, monthlyProfit, revenue) {
    // Update result boxes
    document.getElementById('roiPercent').textContent = roiPercent + '%';
    document.getElementById('netProfit').textContent = '$' + formatNumber(netProfit.toFixed(2));
    document.getElementById('costPerDollar').textContent = '$' + costPerDollar;
    document.getElementById('monthlyProfit').textContent = '$' + formatNumber(monthlyProfit);

    // Generate and display summary
    const summaryText = generateSummary(roiPercent, netProfit, revenue);
    document.getElementById('summaryText').textContent = summaryText;
    document.getElementById('resultsSummary').style.display = 'block';
}

// Generate summary text based on ROI
function generateSummary(roiPercent, netProfit, revenue) {
    let summaryText = '';

    if (netProfit < 0) {
        summaryText = `⚠️ This campaign resulted in a loss of $${formatNumber(Math.abs(netProfit).toFixed(2))}. Consider optimizing your marketing strategy or reallocating budget to better-performing channels.`;
    } else if (roiPercent == 0) {
        summaryText = `Your campaign broke even. You generated $${formatNumber(revenue.toFixed(2))} in revenue matching your investment. Look for ways to improve conversion rates and reduce customer acquisition costs.`;
    } else if (roiPercent < 100) {
        summaryText = `📊 Good start! Your ROI of ${roiPercent}% shows the campaign is profitable. Focus on scaling what's working and optimizing underperforming elements.`;
    } else if (roiPercent < 300) {
        summaryText = `✅ Strong performance! Your ROI of ${roiPercent}% indicates a healthy, well-optimized campaign. This is above industry average for most marketing channels.`;
    } else if (roiPercent < 1000) {
        summaryText = `🚀 Excellent results! Your ROI of ${roiPercent}% is outstanding. You've created a highly efficient marketing campaign. Consider scaling this across similar audiences.`;
    } else {
        summaryText = `⭐ Exceptional! Your ROI of ${roiPercent}% is exceptional. This campaign is generating extraordinary returns. Document your strategy and look for ways to replicate this success.`;
    }

    return summaryText;
}

// Add channel to comparison list
function addChannelToComparison(name, spend, revenue, roi) {
    // Check if channel already exists
    const existingIndex = channelsData.findIndex(c => c.name === name);

    const channelData = {
        name: name,
        spend: spend,
        revenue: revenue,
        roi: roi,
        profit: revenue - spend
    };

    if (existingIndex !== -1) {
        // Update existing channel
        channelsData[existingIndex] = channelData;
    } else {
        // Add new channel
        channelsData.push(channelData);
    }
}

// Update comparison display
function updateComparison() {
    const channelsList = document.getElementById('channelsList');
    channelsList.innerHTML = '';

    if (channelsData.length === 0) return;

    // Sort by ROI descending
    const sortedChannels = [...channelsData].sort((a, b) => b.roi - a.roi);

    sortedChannels.forEach((channel, index) => {
        const roiColor = channel.roi >= 300 ? '#10b981' : channel.roi >= 100 ? '#3b82f6' : channel.roi >= 0 ? '#f59e0b' : '#ef4444';

        const channelHTML = `
            <div class="channel-item">
                <div class="channel-item-info">
                    <h4>${channel.name}</h4>
                    <p>Spend: $${formatNumber(channel.spend.toFixed(2))} | Revenue: $${formatNumber(channel.revenue.toFixed(2))}</p>
                </div>
                <div>
                    <div class="channel-roi" style="color: ${roiColor};">${channel.roi}%</div>
                    <button onclick="removeChannel('${channel.name}')" style="background: none; border: none; color: #ef4444; cursor: pointer; font-weight: bold;">✕</button>
                </div>
            </div>
        `;
        channelsList.innerHTML += channelHTML;
    });

    // Calculate totals
    const totalSpend = channelsData.reduce((sum, c) => sum + c.spend, 0);
    const totalRevenue = channelsData.reduce((sum, c) => sum + c.revenue, 0);
    const totalProfit = totalRevenue - totalSpend;
    const overallROI = (totalSpend > 0) ? ((totalProfit / totalSpend) * 100).toFixed(2) : 0;

    // Update comparison results
    document.getElementById('totalSpend').textContent = '$' + formatNumber(totalSpend.toFixed(2));
    document.getElementById('totalRevenue').textContent = '$' + formatNumber(totalRevenue.toFixed(2));
    document.getElementById('overallROI').textContent = overallROI + '%';
    document.getElementById('totalNetProfit').textContent = '$' + formatNumber(totalProfit.toFixed(2));
}

// Remove channel from comparison
function removeChannel(name) {
    channelsData = channelsData.filter(c => c.name !== name);
    if (channelsData.length === 0) {
        document.getElementById('multiChannelSection').style.display = 'none';
    } else {
        updateComparison();
    }
}

// Reset calculator
function resetCalculator() {
    document.getElementById('channelName').value = '';
    document.getElementById('marketingSpend').value = '';
    document.getElementById('revenue').value = '';
    document.getElementById('timeframe').value = '3';
    
    document.getElementById('roiPercent').textContent = '—';
    document.getElementById('netProfit').textContent = '—';
    document.getElementById('costPerDollar').textContent = '—';
    document.getElementById('monthlyProfit').textContent = '—';
    document.getElementById('resultsSummary').style.display = 'none';
    
    channelsData = [];
    document.getElementById('multiChannelSection').style.display = 'none';
    
    document.getElementById('channelName').focus();
}

// Format numbers with commas
function formatNumber(num) {
    return parseFloat(num).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Handle contact form submission
function handleContactForm(event) {
    event.preventDefault();
    alert('Thank you for your message! We will get back to you soon.');
    event.target.reset();
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Update active nav link
                document.querySelectorAll('.nav-links a').forEach(link => {
                    link.classList.remove('active');
                });
                this.classList.add('active');
            }
        }
    });
});

// Add keyboard shortcut to calculate (Enter key)
document.getElementById('timeframe').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        calculateROI();
    }
});

// Add input validation for numbers
document.querySelectorAll('input[type="number"]').forEach(input => {
    input.addEventListener('input', function() {
        if (this.value < 0) {
            this.value = 0;
        }
    });
});

// Highlight animation on result update
function animateResult(elementId) {
    const element = document.getElementById(elementId);
    element.style.transition = 'all 0.3s ease';
    element.style.transform = 'scale(1.05)';
    setTimeout(() => {
        element.style.transform = 'scale(1)';
    }, 300);
}

// Export results as JSON
function exportResults() {
    if (channelsData.length === 0) {
        alert('No data to export. Please calculate some ROI metrics first.');
        return;
    }

    const totalSpend = channelsData.reduce((sum, c) => sum + c.spend, 0);
    const totalRevenue = channelsData.reduce((sum, c) => sum + c.revenue, 0);
    const totalProfit = totalRevenue - totalSpend;
    const overallROI = (totalSpend > 0) ? ((totalProfit / totalSpend) * 100).toFixed(2) : 0;

    const exportData = {
        generatedAt: new Date().toLocaleDateString(),
        channels: channelsData,
        summary: {
            totalSpend: totalSpend.toFixed(2),
            totalRevenue: totalRevenue.toFixed(2),
            totalProfit: totalProfit.toFixed(2),
            overallROI: overallROI + '%'
        }
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'marketing-roi-report.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Set focus to first input
    document.getElementById('channelName').focus();
    
    // Fade in animation for sections
    const sections = document.querySelectorAll('section');
    sections.forEach((section, index) => {
        section.style.opacity = '0';
        section.style.animation = `fadeIn 0.6s ease-out ${index * 0.1}s forwards`;
    });
});

// Add fade-in animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
