<?php

use App\Http\Controllers\ClientController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\GroupController;
use App\Http\Controllers\GroupMessageController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [ClientController::class, 'register']);
Route::post('/login', [ClientController::class, 'login']);
Route::get('/clients', [ClientController::class, 'index']);
Route::get('/clients-with-last-message', [ClientController::class, 'getClientsWithLastMessage']);

Route::post('/messages', [MessageController::class, 'sendMessage']);
Route::get('/messages/{receiverId}', [MessageController::class, 'getMessages']);

Route::get('/groups', [GroupController::class, 'index']);
Route::post('/groups', [GroupController::class, 'store']);
Route::post('/groups/{group}/add-member', [GroupController::class, 'addMember']);

Route::get('/groups/{group}/messages', [GroupMessageController::class, 'index']);
Route::post('/groups/{group}/messages', [GroupMessageController::class, 'store']);
