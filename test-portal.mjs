#!/usr/bin/env node
import { chromium } from 'playwright';

const BASE_URL = 'http://127.0.0.1:3100';

async function testPortal() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const results = {
    passed: [],
    failed: []
  };

  function pass(test) {
    results.passed.push(test);
    console.log(`✓ ${test}`);
  }

  function fail(test, error) {
    results.failed.push({ test, error: error.message });
    console.log(`✗ ${test}: ${error.message}`);
  }

  try {
    // Test 1: Landing page loads
    console.log('\n🔍 Testing Landing Page...');
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    
    if (await page.locator('text=TI-1C CLASS PORTAL').isVisible()) {
      pass('Landing page title visible');
    } else {
      fail('Landing page title', new Error('Title not found'));
    }

    if (await page.locator('text=25 mahasiswa').isVisible()) {
      pass('Student count displayed');
    } else {
      fail('Student count', new Error('Not found'));
    }

    if (await page.locator('text=FAUZAN').first().isVisible()) {
      pass('Structure grid with student names');
    } else {
      fail('Structure grid', new Error('Student names not found'));
    }

    // Test 2: Login page
    console.log('\n🔍 Testing Login Page...');
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    if (await page.locator('text=Quick Login Demo').isVisible()) {
      pass('Quick login demo section visible');
    } else {
      fail('Quick login demo', new Error('Not found'));
    }

    if (await page.locator('button:has-text("Ketua")').isVisible()) {
      pass('Demo login buttons present');
    } else {
      fail('Demo login buttons', new Error('Not found'));
    }

    // Test 3: Demo login as Ketua
    console.log('\n🔍 Testing Demo Login (Ketua)...');
    await page.locator('button:has-text("Ketua")').click();
    await page.waitForLoadState('networkidle');
    
    const url = page.url();
    if (url.includes('/dashboard')) {
      pass('Demo login redirects to dashboard');
    } else if (url.includes('/ganti-password')) {
      pass('Demo login redirects to password change');
    } else {
      fail('Demo login redirect', new Error(`Unexpected URL: ${url}`));
    }

    // Test 4: Dashboard Overview
    console.log('\n🔍 Testing Dashboard...');
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForLoadState('networkidle');

    if (await page.locator('text=Halo').isVisible()) {
      pass('Dashboard greeting visible');
    } else {
      fail('Dashboard greeting', new Error('Not found'));
    }

    if (await page.locator('text=Tugas Aktif').isVisible()) {
      pass('Dashboard stats cards visible');
    } else {
      fail('Dashboard stats', new Error('Not found'));
    }

    // Test 5: Pengumuman page
    console.log('\n🔍 Testing Pengumuman Page...');
    await page.goto(`${BASE_URL}/dashboard/pengumuman`);
    await page.waitForLoadState('networkidle');

    if (await page.locator('text=Buat Pengumuman').isVisible()) {
      pass('Announcement composer visible for ketua');
    } else {
      fail('Announcement composer', new Error('Not visible'));
    }

    // Check for emoji picker
    const emojiButtons = await page.locator('button[aria-label^="Tambah emoji"]').count();
    if (emojiButtons > 0) {
      pass(`Comment emoji picker present (${emojiButtons} emojis)`);
    } else {
      fail('Comment emoji picker', new Error('Not found'));
    }

    // Test 6: Tugas page
    console.log('\n🔍 Testing Tugas Page...');
    await page.goto(`${BASE_URL}/dashboard/tugas`);
    await page.waitForLoadState('networkidle');

    if (await page.locator('text=Tambah Tugas').isVisible()) {
      pass('Task composer visible for admin');
    } else {
      console.log('⚠ Task composer not visible (may be expected)');
    }

    if (await page.locator('text=Status saya').isVisible()) {
      pass('Task status controls visible');
    } else {
      fail('Task status controls', new Error('Not found'));
    }

    // Test 7: Mata Kuliah page
    console.log('\n🔍 Testing Mata Kuliah Page...');
    await page.goto(`${BASE_URL}/dashboard/matkul`);
    await page.waitForLoadState('networkidle');

    if (await page.locator('text=Sistem Operasi').isVisible()) {
      pass('Course names visible');
    } else {
      fail('Course names', new Error('Not found'));
    }

    // Test 8: Kas page
    console.log('\n🔍 Testing Kas Page...');
    await page.goto(`${BASE_URL}/dashboard/kas`);
    await page.waitForLoadState('networkidle');

    if (await page.locator('text=Saldo').isVisible()) {
      pass('Treasury stats visible');
    } else {
      fail('Treasury stats', new Error('Not found'));
    }

    if (await page.locator('select[name="method"]').first().isVisible()) {
      pass('Payment matrix controls visible');
    } else {
      fail('Payment matrix', new Error('Controls not found'));
    }

    // Test 9: Jadwal page
    console.log('\n🔍 Testing Jadwal Page...');
    await page.goto(`${BASE_URL}/dashboard/jadwal`);
    await page.waitForLoadState('networkidle');

    if (await page.locator('text=Senin').isVisible()) {
      pass('Schedule days visible');
    } else {
      fail('Schedule days', new Error('Not found'));
    }

    // Test 10: Admin page
    console.log('\n🔍 Testing Admin Page...');
    await page.goto(`${BASE_URL}/dashboard/admin`);
    await page.waitForLoadState('networkidle');

    if (await page.locator('text=Manajemen Master').isVisible()) {
      pass('Admin page accessible for ketua');
    } else {
      fail('Admin page', new Error('Not accessible'));
    }

    if (await page.locator('button:has-text("Reset")').first().isVisible()) {
      pass('Password reset buttons visible');
    } else {
      fail('Password reset buttons', new Error('Not found'));
    }

    // Test 11: Health API
    console.log('\n🔍 Testing API Endpoints...');
    const healthResponse = await page.goto(`${BASE_URL}/api/health`);
    const healthJson = await healthResponse.json();
    if (healthJson.ok === true) {
      pass('Health API returns ok: true');
    } else {
      fail('Health API', new Error('Response not ok'));
    }

    // Test 12: Logout
    console.log('\n🔍 Testing Logout...');
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForLoadState('networkidle');
    
    // Find and click logout button
    const logoutBtn = page.locator('button:has-text("Keluar")').first();
    if (await logoutBtn.isVisible()) {
      await logoutBtn.click();
      await page.waitForLoadState('networkidle');
      
      if (page.url() === `${BASE_URL}/` || page.url().includes('login')) {
        pass('Logout redirects to home/login');
      } else {
        fail('Logout redirect', new Error(`Unexpected URL: ${page.url()}`));
      }
    } else {
      fail('Logout button', new Error('Not found'));
    }

  } catch (error) {
    fail('Test suite execution', error);
  } finally {
    await browser.close();
  }

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`✓ Passed: ${results.passed.length}`);
  console.log(`✗ Failed: ${results.failed.length}`);
  
  if (results.failed.length > 0) {
    console.log('\nFailed tests:');
    results.failed.forEach(({ test, error }) => {
      console.log(`  - ${test}: ${error}`);
    });
    process.exit(1);
  } else {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
  }
}

testPortal().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
