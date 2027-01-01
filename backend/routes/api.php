<?php

use App\Http\Controllers\Api\AdminActivityController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BackupController;
use App\Http\Controllers\Api\ContentController;
use App\Http\Controllers\Api\InboxController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\WebsiteController;
use App\Http\Middleware\RecordAdminActions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
    ]);
});

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/activate', [AuthController::class, 'activate'])->middleware('throttle:5,10,setup-');
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

Route::get('/content', [ContentController::class, 'publicIndex']);
Route::get('/media/{filename}', [MediaController::class, 'show']);
Route::post('/inquiries', [WebsiteController::class, 'inquire'])->middleware('throttle:10,1');
Route::post('/subscriptions', [WebsiteController::class, 'subscribe'])->middleware('throttle:10,1');

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware(['auth:sanctum', 'admin']);

Route::prefix('admin')->middleware(['auth:sanctum', 'admin', RecordAdminActions::class])->group(function () {
    Route::get('/activity', [AdminActivityController::class, 'index']);
    Route::get('/live', [ContentController::class, 'live']);
    Route::get('/live/content', [ContentController::class, 'updates']);
    Route::post('/activity', [AdminActivityController::class, 'interactions'])->middleware('throttle:90,1,activity-');
    Route::get('/content', [ContentController::class, 'index']);
    Route::put('/content', [ContentController::class, 'batch']);
    Route::patch('/content/reels', [ContentController::class, 'reels']);
    Route::put('/content/{key}', [ContentController::class, 'update']);
    Route::middleware('can:manage-backups')->group(function () {
        Route::get('/backups', [BackupController::class, 'index']);
        Route::post('/backups', [BackupController::class, 'store'])->middleware('throttle:3,10');
        Route::get('/backups/{name}', [BackupController::class, 'download']);
    });
    Route::get('/archives', [ContentController::class, 'archives']);
    Route::post('/archives/{id}/restore', [ContentController::class, 'restore'])->whereNumber('id');
    Route::delete('/archives/{id}', [ContentController::class, 'destroy'])->whereNumber('id');
    Route::match(['get', 'put'], '/draft', [WebsiteController::class, 'draft']);
    Route::get('/inbox/summary', [InboxController::class, 'summary']);
    Route::get('/inbox/{type}', [InboxController::class, 'index']);
    Route::patch('/inbox/inquiries/{id}', [InboxController::class, 'handleInquiry'])->whereNumber('id');
    Route::post('/inbox/subscriptions/{id}/unsubscribe', [InboxController::class, 'unsubscribe'])->whereNumber('id');
    Route::get('/media', [MediaController::class, 'index']);
    Route::post('/media', [MediaController::class, 'store']);
    Route::post('/reel-thumbnail', [MediaController::class, 'reelThumbnail'])->middleware('throttle:30,1');
});
