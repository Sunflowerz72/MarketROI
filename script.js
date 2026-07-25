let channelsData = [];

function calculateROI() {
    const channelName = document.getElementById('channelName').value;
    const marketingSpend = parseFloat(document.getElementById('marketingSpend').value);
    const revenue = parseFloat(document.getElementById('revenue').value);
    const reach = parseInt(document.getElementById('reach').value, 10);
    const conversions = parseInt(document.getElementById('conversions').value, 10);
    const campaignGoal = parseFloat(document.getElementById('campaignGoal').value);
    const timeframe = parseFloat(document.getElementById('timeframe').value);
    const campaignType = document.getElementById('channelType').value;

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

    if (isNaN(conversions) || conversions < 0) {
        alert('Please enter a valid conversion count');
        return;
    }

    if (isNaN(campaignGoal) || campaignGoal < 0) {
        alert('Please enter a valid target ROI');
        return;
    }

    if (isNaN(timeframe) || timeframe < 1) {
        alert('Please enter a valid timeframe');
        return;
    }

    // Calculations
    const netProfit = revenue - marketingSpend;
    const roiPercent = (marketingSpend > 0) ? ((netProfit / marketingSpend) * 100).toFixed(2) : 0;
    const roas = (marketingSpend > 0) ? (revenue / marketingSpend).toFixed(2) : 0;
    const cac = (conversions > 0) ? (marketingSpend / conversions).toFixed(2) : null;
    const profitMargin = (revenue > 0) ? ((netProfit / revenue) * 100).toFixed(2) : 0;
    const conversionRate = (reach > 0) ? ((conversions / reach) * 100).toFixed(2) : null;
    const revenuePerConversion = (conversions > 0) ? (revenue / conversions).toFixed(2) : null;
    const goalProgress = (campaignGoal > 0) ? ((roiPercent / campaignGoal) * 100).toFixed(0) : 0;
    const monthlyProfit = (netProfit / timeframe).toFixed(2);

    // Display single channel results
    displayResults(roiPercent, netProfit, roas, cac, conversionRate, revenuePerConversion, profitMargin, monthlyProfit, revenue, conversions, goalProgress, campaignGoal);

    // Add to multi-channel list
    addChannelToComparison(channelName, marketingSpend, revenue, reach, roiPercent, campaignType, conversions, conversionRate, revenuePerConversion, campaignGoal, roas, cac, profitMargin, goalProgress);

    // Show multi-channel section
    document.getElementById('multiChannelSection').style.display = 'block';
    updateComparison();
}

function displayResults(roiPercent, netProfit, roas, cac, conversionRate, revenuePerConversion, profitMargin, monthlyProfit, revenue, conversions, goalProgress, campaignGoal) {
    document.getElementById('roiPercent').textContent = formatNumber(roiPercent, 2) + '%';
    document.getElementById('netProfit').textContent = '$' + formatNumber(netProfit, 2);
    document.getElementById('roasValue').textContent = formatNumber(roas, 2) + 'x';
    document.getElementById('cacValue').textContent = cac !== null ? '$' + formatNumber(cac, 2) : '—';
    document.getElementById('conversionRate').textContent = conversionRate !== null ? formatNumber(conversionRate, 2) + '%' : '—';
    document.getElementById('revenuePerConversion').textContent = revenuePerConversion !== null ? '$' + formatNumber(revenuePerConversion, 2) : '—';
    document.getElementById('profitMargin').textContent = formatNumber(profitMargin, 2) + '%';
    document.getElementById('goalAttainment').textContent = formatNumber(goalProgress, 2) + '%';
    document.getElementById('monthlyProfit').textContent = '$' + formatNumber(monthlyProfit, 2);

    // Generate and display summary and badge
    const summaryText = generateSummary(roiPercent, netProfit, revenue, campaignGoal, conversions);
    document.getElementById('summaryText').textContent = summaryText;
    document.getElementById('resultsSummary').style.display = 'block';
    updatePerformanceBadge(roiPercent, netProfit, goalProgress);

    // Animate values
    ['roiPercent', 'netProfit', 'roasValue', 'cacValue', 'profitMargin', 'monthlyProfit', 'goalAttainment', 'performanceBadge'].forEach(animateResult);
}

// Generate summary text based on ROI
function generateSummary(roiPercent, netProfit, revenue, campaignGoal, conversions) {
    let summaryText = '';
    const goalProgress = campaignGoal > 0 ? ((roiPercent / campaignGoal) * 100).toFixed(2) : 0;

    if (netProfit < 0) {
        summaryText = `⚠️ This campaign resulted in a loss of $${formatNumber(Math.abs(netProfit), 2)}. Reevaluate the channel mix and lower acquisition costs.`;
    } else if (roiPercent == 0) {
        summaryText = `Your campaign broke even. You generated $${formatNumber(revenue, 2)} in revenue. Improve conversion rates to move into profitable territory.`;
    } else if (roiPercent < 100) {
        summaryText = `This campaign is profitable but below target. Your ROI is ${formatNumber(roiPercent, 2)}%. Focus on better audience targeting and creative optimization.`;
    } else if (roiPercent < 300) {
        summaryText = `This campaign is strong. ROI is ${formatNumber(roiPercent, 2)}%, which is healthy for most marketing channels. Continue scaling the best-performing campaigns.`;
    } else if (roiPercent < 1000) {
        summaryText = `This campaign is delivering excellent returns. ROI is ${formatNumber(roiPercent, 2)}%. Reinforce the strategies that are driving this growth.`;
    } else {
        summaryText = `This campaign is delivering exceptional returns. ROI is ${formatNumber(roiPercent, 2)}%. Keep moving with the current approach.`;
    }

    if (campaignGoal > 0) {
        summaryText += ` Target progress: ${formatNumber(goalProgress, 2)}% of ${formatNumber(campaignGoal, 2)}% ROI.`;
    }

    if (conversions > 0 && revenue > 0) {
        const revenuePerConversion = (revenue / conversions).toFixed(2);
        summaryText += ` Revenue per conversion is $${formatNumber(revenuePerConversion)}.`;
    }

    return summaryText;
}

function addChannelToComparison(name, spend, revenue, reach, roi, type, conversions, conversionRate, revenuePerConversion, goal, roas, cac, profitMargin, goalAttainment) {
    const existingIndex = channelsData.findIndex(c => c.name === name);

    const channelData = {
        name: name,
        type: type,
        spend: spend,
        revenue: revenue,
        reach: reach,
        conversions: conversions,
        conversionRate: conversionRate,
        revenuePerConversion: revenuePerConversion,
        goal: goal,
        roas: roas,
        cac: cac,
        profitMargin: profitMargin,
        goalAttainment: goalAttainment,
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

    if (channelsData.length === 0) {
        document.getElementById('exportResultsBtn').disabled = true;
        document.getElementById('exportCsvBtn').disabled = true;
        updateDashboard();
        return;
    }

    const sortedChannels = [...channelsData].sort((a, b) => parseFloat(b.roi) - parseFloat(a.roi));

    if (sortedChannels.length === 0) {
        channelsList.innerHTML = '<div class="chart-empty">No campaigns yet.</div>';
    } else {
        sortedChannels.forEach((channel) => {
            const roiColor = channel.roi >= 300 ? '#10b981' : channel.roi >= 100 ? '#3b82f6' : channel.roi >= 0 ? '#f59e0b' : '#ef4444';

            const channelHTML = `
                <div class="channel-item">
                    <div class="channel-item-info">
                        <h4>${channel.name}</h4>
                        <p>${channel.type}</p>
                        <p>Spend: $${formatNumber(channel.spend, 2)}</p>
                        <p>Revenue: $${formatNumber(channel.revenue, 2)}</p>
                    </div>
                    <div>
                        <div class="channel-roi" style="color: ${roiColor};">${formatNumber(channel.roi, 2)}%</div>
                        <button onclick="removeChannel('${channel.name}')" style="background: none; border: none; color: #ef4444; cursor: pointer; font-weight: bold;">✕</button>
                    </div>
                </div>
            `;
            channelsList.innerHTML += channelHTML;
        });
    }

    const totalSpend = channelsData.reduce((sum, c) => sum + c.spend, 0);
    const totalRevenue = channelsData.reduce((sum, c) => sum + c.revenue, 0);
    const totalProfit = totalRevenue - totalSpend;
    const overallROI = (totalSpend > 0) ? ((totalProfit / totalSpend) * 100).toFixed(2) : 0;

    document.getElementById('totalSpend').textContent = '$' + formatNumber(totalSpend, 2);
    document.getElementById('totalRevenue').textContent = '$' + formatNumber(totalRevenue, 2);
    document.getElementById('overallROI').textContent = formatNumber(overallROI, 2) + '%';
    document.getElementById('totalNetProfit').textContent = '$' + formatNumber(totalProfit, 2);
    document.getElementById('exportResultsBtn').disabled = false;
    document.getElementById('exportCsvBtn').disabled = false;
    updateDashboard();
}

// Remove channel from comparison
function removeChannel(name) {
    channelsData = channelsData.filter(c => c.name !== name);
    if (channelsData.length === 0) {
        document.getElementById('multiChannelSection').style.display = 'none';
    }
    updateComparison();
}

function updateDashboard() {
    const count = channelsData.length;
    const totalROI = channelsData.reduce((sum, item) => sum + parseFloat(item.roi), 0);
    const avgROI = count > 0 ? (totalROI / count).toFixed(2) : 0;
    const avgROAS = count > 0 ? (channelsData.reduce((sum, item) => sum + parseFloat(item.roas), 0) / count).toFixed(2) : 0;
    const avgMargin = count > 0 ? (channelsData.reduce((sum, item) => sum + parseFloat(item.profitMargin), 0) / count).toFixed(2) : 0;
    const avgConversionRate = count > 0 ? (channelsData.reduce((sum, item) => sum + parseFloat(item.conversionRate || 0), 0) / count).toFixed(2) : 0;
    const topChannel = count > 0 ? [...channelsData].sort((a, b) => b.roi - a.roi)[0].name : '—';

    document.getElementById('dashboardCount').textContent = count;
    document.getElementById('dashboardAvgROI').textContent = `${formatNumber(avgROI, 2)}%`;
    document.getElementById('dashboardAvgROAS').textContent = `${formatNumber(avgROAS, 2)}x`;
    document.getElementById('dashboardAvgMargin').textContent = `${formatNumber(avgMargin, 2)}%`;
    document.getElementById('dashboardAvgConversionRate').textContent = `${formatNumber(avgConversionRate, 2)}%`;
    document.getElementById('dashboardTopChannel').textContent = topChannel;
}

function renderChart(sortedChannels = channelsData) {
    const chart = document.getElementById('chartBars');
    if (!chart) {
        return;
    }

    chart.innerHTML = '';

    if (sortedChannels.length === 0) {
        chart.innerHTML = '<div class="chart-empty">Add a campaign to view the ROI chart.</div>';
        return;
    }

    const maxROI = Math.max(...sortedChannels.map(channel => parseFloat(channel.roi), 0), 100);

    sortedChannels.forEach(channel => {
        const barWidth = Math.max(6, Math.min(100, (parseFloat(channel.roi) / maxROI) * 100));
        const roiColor = parseFloat(channel.roi) >= 300 ? 'var(--success-color)' : parseFloat(channel.roi) >= 100 ? 'var(--secondary-color)' : parseFloat(channel.roi) >= 0 ? 'var(--warning-color)' : 'var(--danger-color)';

        const bar = document.createElement('div');
        bar.className = 'chart-bar-item';
        bar.innerHTML = `
            <div class="chart-bar-label">
                <span>${channel.name}</span>
                <span>${channel.roi}%</span>
            </div>
            <div class="chart-bar-track">
                <div class="chart-bar-fill" style="width: ${barWidth}%; background: ${roiColor};"></div>
            </div>
        `;
        chart.appendChild(bar);
    });
}

function exportCSV() {
    if (channelsData.length === 0) {
        alert('No data to export. Please calculate some ROI metrics first.');
        return;
    }

    const headers = ['Campaign', 'Type', 'Spend', 'Revenue', 'Reach', 'Conversions', 'Conversion Rate (%)', 'Revenue / Conversion', 'Target ROI', 'Goal Attainment (%)', 'ROAS', 'CAC', 'Profit Margin', 'ROI (%)', 'Profit'];
    const rows = channelsData.map(c => [
        c.name,
        c.type,
        c.spend.toFixed(2),
        c.revenue.toFixed(2),
        c.reach || 0,
        c.conversions,
        c.conversionRate !== null ? c.conversionRate : '—',
        c.revenuePerConversion !== null ? c.revenuePerConversion : '—',
        c.goal,
        c.goalAttainment + '%',
        c.roas,
        c.cac !== null ? c.cac : '—',
        c.profitMargin + '%',
        c.roi,
        c.profit.toFixed(2)
    ]);

    const csvContent = [headers, ...rows].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'marketing-roi-report.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function saveSession() {
    localStorage.setItem('marketROI_session', JSON.stringify({
        channelsData,
        savedAt: new Date().toISOString()
    }));
    alert('Session saved successfully.');
    updateSessionStatus('Session saved at ' + new Date().toLocaleString());
}

function updateSessionStatus(message) {
    const status = document.getElementById('sessionStatus');
    status.textContent = message;
}

function loadLastSession() {
    const sessionData = localStorage.getItem('marketROI_session');

    if (!sessionData) {
        alert('No saved session found.');
        updateSessionStatus('No saved session available.');
        return;
    }

    const parsed = JSON.parse(sessionData);
    channelsData = parsed.channelsData || [];
    document.getElementById('multiChannelSection').style.display = channelsData.length > 0 ? 'block' : 'none';
    updateComparison();
    alert('Session restored from saved data.');
    updateSessionStatus(`Loaded session from ${new Date(parsed.savedAt).toLocaleString()}`);
}

// Reset calculator
function resetCalculator() {
    document.getElementById('channelName').value = '';
    document.getElementById('marketingSpend').value = '';
    document.getElementById('revenue').value = '';
    document.getElementById('timeframe').value = '3';
    
    document.getElementById('roiPercent').textContent = '—';
    document.getElementById('netProfit').textContent = '—';
    document.getElementById('roasValue').textContent = '—';
    document.getElementById('cacValue').textContent = '—';
    document.getElementById('profitMargin').textContent = '—';
    document.getElementById('monthlyProfit').textContent = '—';
    document.getElementById('goalAttainment').textContent = '—';
    document.getElementById('resultsSummary').style.display = 'none';
    document.getElementById('performanceBadge').style.display = 'none';
    document.getElementById('exportResultsBtn').disabled = true;
    document.getElementById('exportCsvBtn').disabled = true;
    document.getElementById('channelType').value = 'Social Media';
    document.getElementById('conversions').value = '';
    document.getElementById('campaignGoal').value = '200';
    
    channelsData = [];
    document.getElementById('multiChannelSection').style.display = 'none';
    updateDashboard();
    renderChart();
    
    document.getElementById('channelName').focus();
}

// Format numbers with commas
function formatNumber(num, digits = 2) {
    const parsed = typeof num === 'number' ? num : parseFloat(num);
    if (!Number.isFinite(parsed)) {
        return '0';
    }

    return parsed.toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
    });
}

// Handle contact form submission
function handleContactForm(event) {
    event.preventDefault();
    const form = event.target;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const status = document.getElementById('contactStatus');

    if (!name || !email || !message) {
        status.textContent = 'Please fill in all fields before sending your message.';
        status.style.color = 'var(--danger-color)';
        return;
    }

    const mailTo = 'sunflowerz7252@gmail.com';
    const subject = encodeURIComponent(`[MarketROI Inquiry] ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    const mailtoLink = `mailto:${mailTo}?subject=${subject}&body=${body}`;

    status.textContent = 'Preparing your message...';
    status.style.color = 'var(--dark-color)';

    // Trigger mail client using multiple methods for better compatibility
    const tempLink = document.createElement('a');
    tempLink.href = mailtoLink;
    tempLink.style.display = 'none';
    document.body.appendChild(tempLink);
    tempLink.click();
    window.location.href = mailtoLink;
    window.open(mailtoLink, '_self');
    document.body.removeChild(tempLink);

    setTimeout(() => {
        status.innerHTML = 'If your email client did not open, please send your message manually to <strong>sunflowerz7252@gmail.com</strong>.';
        status.style.color = 'var(--text-color)';
    }, 800);

    setTimeout(() => {
        if (!document.hidden) {
            form.reset();
        }
    }, 300);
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

function updatePerformanceBadge(roiPercent, netProfit, goalProgress) {
    const badge = document.getElementById('performanceBadge');
    badge.style.display = 'inline-flex';
    const numericROI = parseFloat(roiPercent);

    if (netProfit < 0) {
        badge.textContent = 'Loss';
        badge.style.background = 'var(--danger-color)';
    } else if (goalProgress >= 100) {
        badge.textContent = 'Goal Achieved';
        badge.style.background = 'var(--success-color)';
    } else if (numericROI < 100) {
        badge.textContent = 'Profit';
        badge.style.background = 'var(--warning-color)';
    } else if (numericROI < 300) {
        badge.textContent = 'Strong';
        badge.style.background = 'var(--secondary-color)';
    } else {
        badge.textContent = 'Excellent';
        badge.style.background = 'var(--success-color)';
    }
}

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
    const totalReach = channelsData.reduce((sum, c) => sum + (c.reach || 0), 0);
    const totalConversions = channelsData.reduce((sum, c) => sum + c.conversions, 0);
    const averageConversionRate = totalReach > 0 ? ((totalConversions / totalReach) * 100).toFixed(2) : 0;
    const totalProfit = totalRevenue - totalSpend;
    const overallROI = (totalSpend > 0) ? ((totalProfit / totalSpend) * 100).toFixed(2) : 0;

    const exportData = {
        generatedAt: new Date().toLocaleDateString(),
        channels: channelsData,
        summary: {
            totalSpend: totalSpend.toFixed(2),
            totalRevenue: totalRevenue.toFixed(2),
            totalProfit: totalProfit.toFixed(2),
            overallROI: overallROI + '%',
            campaignsTracked: channelsData.length,
            totalReach: totalReach,
            totalConversions: totalConversions,
            averageConversionRate: averageConversionRate + '%'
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
    document.getElementById('exportResultsBtn').disabled = true;
    document.getElementById('exportCsvBtn').disabled = true;
    updateDashboard();
    renderChart();
    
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
