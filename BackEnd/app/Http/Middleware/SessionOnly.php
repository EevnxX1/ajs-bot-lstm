<?php

namespace App\Http\Middleware;

use Illuminate\Session\Middleware\StartSession;

class SessionOnly extends StartSession
{
    // Inherit session handling without CSRF
}
